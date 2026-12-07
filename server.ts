import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import pg from 'pg';
import {
  unpackJosaaArchive,
  queryJosaaArchiveRows,
  getFiveYearTrendForProgram,
} from './src/lib/josaaParser.js';
import {
  buildProgramKey,
  computeProgramStatsFromRows,
  calculateCalibratedProbability,
  runHistoricalBacktest,
} from './src/lib/probabilityEngine.js';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isPlaceholderValue(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length < 10) return true;
  return /your[_-]|placeholder|example|replace[_-]me/i.test(trimmed);
}

// Load local .env.local / .env files in development without overriding valid platform Secrets
function loadLocalEnvFiles() {
  for (const filename of ['.env.local', '.env']) {
    const filePath = path.resolve(__dirname, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        const existing = process.env[key];
        const existingInvalid =
          !existing ||
          !String(existing).trim() ||
          isPlaceholderValue(existing) ||
          (key === 'DATABASE_URL' && /^postgres(ql)?:\/\/[^:@]+@/i.test(existing));
        if (key && existingInvalid) {
          process.env[key] = val;
        }
      }
    } catch {
      // ignore unreadable local env files
    }
  }
}
loadLocalEnvFiles();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lazy-loaded official JoSAA 2021-2025 OR-CR archive (used if DATABASE_URL is not yet attached)
interface JosaaArchiveCache {
  meta: Record<string, unknown>;
  rows: ReturnType<typeof unpackJosaaArchive>;
  statsByKey: Map<string, ReturnType<typeof computeProgramStatsFromRows>[number]>;
  backtest: ReturnType<typeof runHistoricalBacktest>;
}
let josaaArchiveCache: JosaaArchiveCache | null = null;

function getJosaaArchive(): JosaaArchiveCache | null {
  if (josaaArchiveCache) return josaaArchiveCache;
  const archivePath = path.resolve(__dirname, 'data', 'josaa_cutoffs_2021_2025.json');
  if (!fs.existsSync(archivePath)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(archivePath, 'utf8'));
    const rows = unpackJosaaArchive(raw);
    const statsList = computeProgramStatsFromRows(rows);
    const statsByKey = new Map(statsList.map((s) => [buildProgramKey(s), s]));
    const backtest = runHistoricalBacktest(rows, { trainMaxYear: 2024, testYear: 2025 });
    josaaArchiveCache = { meta: raw.meta || {}, rows, statsByKey, backtest };
    return josaaArchiveCache;
  } catch (err) {
    console.error('Failed to load JoSAA 2021-2025 archive:', err);
    return null;
  }
}

/**
 * Resolves the Supabase project base URL for public Storage buckets (e.g. `profilepic`)
 * from SUPABASE_URL, VITE_SUPABASE_URL, PGHOST, or the Supabase host inside DATABASE_URL.
 */
function getSupabasePublicBaseUrl(): string {
  const direct = [process.env.SUPABASE_URL, process.env.VITE_SUPABASE_URL].find(
    (u) => u && /^https?:\/\//i.test(u.trim()) && !isPlaceholderValue(u)
  );
  if (direct) return direct.trim().replace(/\/+$/, '');

  const hostSource = `${process.env.PGHOST || ''} ${process.env.DATABASE_URL || ''}`;
  const directMatch = hostSource.match(/db\.([a-z0-9]+)\.supabase\.co/i);
  if (directMatch?.[1]) {
    return `https://${directMatch[1]}.supabase.co`;
  }
  const poolerMatch = hostSource.match(/postgres\.([a-z0-9]+)@/i);
  if (poolerMatch?.[1]) {
    return `https://${poolerMatch[1]}.supabase.co`;
  }
  return '';
}

function buildMentorImageUrl(profileImagePath: string | null | undefined): string | null {
  if (!profileImagePath || !String(profileImagePath).trim()) return null;
  const raw = String(profileImagePath).trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  const base = getSupabasePublicBaseUrl();
  if (!base) return null;
  const cleanPath = raw.replace(/^\/+/, '');
  return `${base}/storage/v1/object/public/profilepic/${cleanPath}`;
}

// Lazy Supabase HTTPS client (works reliably over port 443 even when direct IPv6 port 5432 is refused)
let supabaseServerClient: SupabaseClient | null = null;
function getSupabaseClient(): SupabaseClient | null {
  if (supabaseServerClient) return supabaseServerClient;
  const url = getSupabasePublicBaseUrl();
  const key = [process.env.SUPABASE_ANON_KEY, process.env.VITE_SUPABASE_ANON_KEY].find(
    (k) => k && !isPlaceholderValue(k)
  );
  if (!url || !key) return null;
  supabaseServerClient = createClient(url, key.trim(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabaseServerClient;
}

// Lazy PostgreSQL pool (used for non-Supabase PG, pooler URLs, or when HTTPS client is not configured)
let pgPool: pg.Pool | null = null;
let pgSkipUntil = 0;

function markPgTemporarilyUnavailable() {
  pgSkipUntil = Date.now() + 5 * 60_000;
}

function isDirectSupabaseIpv6Host(hostOrUrl: string): boolean {
  return /db\.[a-z0-9]+\.supabase\.co/i.test(hostOrUrl);
}

function getPgPool(): pg.Pool | null {
  if (Date.now() < pgSkipUntil) return null;
  if (pgPool) return pgPool;
  const connStr = process.env.DATABASE_URL;
  const pgHost = process.env.PGHOST?.trim();
  const pgPassword = process.env.PGPASSWORD;

  // Prefer the HTTPS Supabase client over Supabase's direct IPv6-only db.*.supabase.co:5432 socket
  // to avoid ECONNREFUSED on IPv4/container networks.
  const hasHttpsSupabase = Boolean(getSupabaseClient());
  if (
    hasHttpsSupabase &&
    ((connStr && isDirectSupabaseIpv6Host(connStr)) || (pgHost && isDirectSupabaseIpv6Host(pgHost)))
  ) {
    return null;
  }

  try {
    if (connStr && !isPlaceholderValue(connStr)) {
      pgPool = new Pool({
        connectionString: connStr,
        ssl:
          connStr.includes('localhost') || connStr.includes('127.0.0.1')
            ? false
            : { rejectUnauthorized: false },
        connectionTimeoutMillis: 4000,
        max: 8,
      });
      pgPool.on('error', () => {
        markPgTemporarilyUnavailable();
      });
      return pgPool;
    }

    if (pgHost && pgPassword && !isPlaceholderValue(pgHost)) {
      pgPool = new Pool({
        host: pgHost,
        port: Number(process.env.PGPORT || 5432),
        database: process.env.PGDATABASE || 'postgres',
        user: process.env.PGUSER || 'postgres',
        password: pgPassword,
        ssl:
          pgHost === 'localhost' || pgHost === '127.0.0.1'
            ? false
            : { rejectUnauthorized: false },
        connectionTimeoutMillis: 4000,
        max: 8,
      });
      pgPool.on('error', () => {
        markPgTemporarilyUnavailable();
      });
      return pgPool;
    }

    return null;
  } catch {
    markPgTemporarilyUnavailable();
    return null;
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = [
    process.env.GEMINI_API_KEY,
    process.env.API_KEY,
    process.env.VITE_GEMINI_API_KEY,
  ].find((k) => k && !isPlaceholderValue(k));
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  en: 'Respond in clear, concise, authoritative English.',
  'hi-en':
    'Respond in natural, friendly Hinglish (Hindi written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
  'te-en':
    'Respond in natural, friendly Tenglish (Telugu written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
};

function buildSystemInstruction(language: string): string {
  const langGuide = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
  return [
    'You are Guruvela Assistant, an expert Indian engineering admissions counselor specializing in JoSAA (IITs, NITs, IIITs, GFTIs) and CSAB Special Rounds.',
    langGuide,
    'Provide accurate, structured, actionable guidance in 2 to 5 concise sentences (or short bullet points when listing steps or documents).',
    'Cover JoSAA seat allocation rules (Freeze, Float, Slide), document verification (Class 10/12 marksheets, JEE Admit/Scorecard, Medical Certificate Annexure-7, Category certificates OBC-NCL/EWS issued after April 1, SC/ST, PwD), IIT Preparatory courses, colorblindness branch restrictions, Home State vs Other State quotas, and CSAB Special Round rules.',
    'If the student asks for exact college predictions for their rank, invite them to share their JEE rank, category (OPEN, OBC-NCL, EWS, SC, ST), and exam (JEE Main or JEE Advanced) or direct them to the Guruvela Rank Predictor.',
    'Never fabricate official cutoff numbers or deadlines; remind students to double-check final dates on josaa.nic.in or csab.nic.in.',
  ].join(' ');
}

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string,
  maxRetries = 2
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error('Empty response received from Gemini.');
      }
      return text;
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const isRetryable = status === 429 || (typeof status === 'number' && status >= 500);
      if (isRetryable && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health & capability status
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: Boolean(getGeminiClient()),
      databaseConfigured: Boolean(getPgPool() || getSupabaseClient()),
      supabaseStorageConfigured: Boolean(getSupabasePublicBaseUrl()),
    });
  });

  // Server-side Gemini Chat Endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, language = 'en', history = [] } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        console.warn('GEMINI_API_KEY is not configured on the server.');
        res.status(503).json({
          error:
            'Guruvela AI chat is temporarily unavailable right now. You can still use the Quick Topics above or enter your JEE rank and category for instant college matches.',
          code: 'API_KEY_MISSING',
        });
        return;
      }

      const safeHistory: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      if (Array.isArray(history)) {
        for (const turn of history.slice(-8)) {
          if (
            turn &&
            typeof turn.content === 'string' &&
            turn.content.trim() &&
            (turn.type === 'user' || turn.type === 'bot')
          ) {
            safeHistory.push({
              role: turn.type === 'user' ? 'user' : 'model',
              parts: [{ text: turn.content.slice(0, 1200) }],
            });
          }
        }
      }

      const normalizedContents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      for (const item of safeHistory) {
        if (normalizedContents.length === 0 && item.role === 'model') continue;
        if (
          normalizedContents.length > 0 &&
          normalizedContents[normalizedContents.length - 1].role === item.role
        ) {
          continue;
        }
        normalizedContents.push(item);
      }
      if (
        normalizedContents.length > 0 &&
        normalizedContents[normalizedContents.length - 1].role === 'user'
      ) {
        normalizedContents.pop();
      }
      normalizedContents.push({
        role: 'user',
        parts: [{ text: message.trim().slice(0, 2000) }],
      });

      const reply = await callGeminiWithRetry(
        ai,
        normalizedContents,
        buildSystemInstruction(typeof language === 'string' ? language : 'en')
      );

      res.json({ reply });
    } catch (err: unknown) {
      console.error('Server /api/chat error:', err);
      const status = (err as { status?: number })?.status;
      const errMsg = err instanceof Error ? err.message : 'Failed to generate AI response.';

      if (status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(errMsg)) {
        res.status(403).json({
          error:
            'Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMsg)) {
        res.status(429).json({
          error:
            'Rate limit reached on the Gemini API. Please wait a moment or switch to a billing-enabled key in Settings > Secrets.',
          code: 'RESOURCE_EXHAUSTED',
        });
        return;
      }
      if (status === 400 || status === 404) {
        res.status(status).json({
          error:
            'Unable to process this request with the configured Gemini model. Please try again.',
          code: status === 404 ? 'MODEL_NOT_FOUND' : 'INVALID_REQUEST',
        });
        return;
      }
      res.status(500).json({
        error: 'Unable to reach Guruvela AI right now. Please try again in a moment.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  // Live Site Metrics from Supabase (for Landing Page architectural cards)
  app.get('/api/data/site-stats', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const [cutoffs, stats, csab, mentors, docs, pages, validation] = await Promise.all([
          pool.query('SELECT COUNT(*)::int AS c FROM public.college_cutoffs'),
          pool.query('SELECT COUNT(*)::int AS c FROM public.program_cutoff_stats'),
          pool.query('SELECT COUNT(*)::int AS c FROM public.csab_college_cutoffs'),
          pool.query('SELECT COUNT(*)::int AS c FROM public.mentors WHERE active = true'),
          pool.query("SELECT COUNT(*)::int AS c FROM public.document WHERE category = 'JoSAA'"),
          pool.query('SELECT COUNT(*)::int AS c FROM public.content_pages'),
          pool.query(
            'SELECT accuracy_pct, ece_pct, programs_evaluated FROM public.probability_model_validations ORDER BY evaluated_at DESC LIMIT 1'
          ),
        ]);
        res.json({
          configured: true,
          source: 'database',
          data: {
            josaaCutoffs: cutoffs.rows[0]?.c || 0,
            programProfiles: stats.rows[0]?.c || 0,
            csabCutoffs: csab.rows[0]?.c || 0,
            activeMentors: mentors.rows[0]?.c || 0,
            officialDocuments: docs.rows[0]?.c || 0,
            multilingualGuides: pages.rows[0]?.c || 0,
            backtestAccuracyPct: Number(validation.rows[0]?.accuracy_pct || 0),
            backtestEcePct: Number(validation.rows[0]?.ece_pct || 0),
            programsEvaluated: Number(validation.rows[0]?.programs_evaluated || 0),
          },
        });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL site-stats error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const [cutoffs, stats, csab, mentors, docs, pages, validation] = await Promise.all([
          sb.from('college_cutoffs').select('*', { count: 'exact', head: true }),
          sb.from('program_cutoff_stats').select('*', { count: 'exact', head: true }),
          sb.from('csab_college_cutoffs').select('*', { count: 'exact', head: true }),
          sb.from('mentors').select('*', { count: 'exact', head: true }).eq('active', true),
          sb.from('document').select('*', { count: 'exact', head: true }),
          sb.from('content_pages').select('*', { count: 'exact', head: true }),
          sb
            .from('probability_model_validations')
            .select('accuracy_pct, ece_pct, programs_evaluated')
            .order('evaluated_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);
        res.json({
          configured: true,
          source: 'supabase',
          data: {
            josaaCutoffs: cutoffs.count || 0,
            programProfiles: stats.count || 0,
            csabCutoffs: csab.count || 0,
            activeMentors: mentors.count || 0,
            officialDocuments: docs.count || 0,
            multilingualGuides: pages.count || 0,
            backtestAccuracyPct: Number(validation.data?.accuracy_pct || 0),
            backtestEcePct: Number(validation.data?.ece_pct || 0),
            programsEvaluated: Number(validation.data?.programs_evaluated || 0),
          },
        });
        return;
      } catch (err) {
        console.error('Supabase site-stats error:', err);
      }
    }

    const archive = getJosaaArchive();
    res.json({
      configured: Boolean(archive),
      source: archive ? 'josaa_archive' : 'none',
      data: archive
        ? {
            josaaCutoffs: archive.rows.length,
            programProfiles: archive.statsByKey.size,
            csabCutoffs: 0,
            activeMentors: 0,
            officialDocuments: 0,
            multilingualGuides: 0,
            backtestAccuracyPct: archive.backtest.accuracy_pct,
            backtestEcePct: archive.backtest.ece_pct,
            programsEvaluated: archive.backtest.programs_evaluated,
          }
        : null,
    });
  });

  // Probability Model Walk-Forward Validation Metrics (2021-2024 -> 2025)
  app.get('/api/data/probability-validation', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          `SELECT model_version, train_years, test_year, programs_evaluated, predictions_evaluated,
                  accuracy_pct, brier_score, ece_pct, calibration_bands, evaluated_at
           FROM public.probability_model_validations
           ORDER BY evaluated_at DESC
           LIMIT 1`
        );
        if (result.rows.length > 0) {
          res.json({ configured: true, source: 'database', data: result.rows[0] });
          return;
        }
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL probability-validation error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data } = await sb
          .from('probability_model_validations')
          .select(
            'model_version, train_years, test_year, programs_evaluated, predictions_evaluated, accuracy_pct, brier_score, ece_pct, calibration_bands, evaluated_at'
          )
          .order('evaluated_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (data) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
      } catch (err) {
        console.error('Supabase probability-validation error:', err);
      }
    }

    const archive = getJosaaArchive();
    if (archive) {
      res.json({ configured: true, source: 'josaa_archive', data: archive.backtest });
      return;
    }
    res.json({ configured: false, data: null });
  });

  // JoSAA 2021-2025 Official Archive Summary
  app.get('/api/data/josaa-summary', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(`
          SELECT year, MAX(round_no)::int AS final_round, COUNT(*)::int AS record_count,
                 COUNT(DISTINCT institute_name)::int AS institute_count
          FROM public.college_cutoffs
          GROUP BY year
          ORDER BY year DESC
        `);
        if (result.rows.length > 0) {
          const yearsMeta: Record<string, unknown> = {};
          let totalRecords = 0;
          for (const r of result.rows) {
            totalRecords += r.record_count;
            yearsMeta[String(r.year)] = {
              year: r.year,
              finalRound: r.final_round,
              recordCount: r.record_count,
              instituteCount: r.institute_count,
            };
          }
          res.json({
            configured: true,
            source: 'database',
            meta: {
              source: 'Supabase PostgreSQL (Official JoSAA NIC Archive)',
              totalRecords,
              years: result.rows.map((r) => r.year),
              yearsMeta,
            },
          });
          return;
        }
      } catch (err) {
        console.error('PostgreSQL josaa-summary error:', err);
      }
    }

    const archive = getJosaaArchive();
    if (!archive) {
      res.json({ configured: false, meta: null });
      return;
    }
    res.json({ configured: true, source: 'josaa_archive', meta: archive.meta });
  });

  // 5-Year Historical Cutoff Trend (2021-2025) for a specific Institute + Branch
  app.post('/api/data/josaa-trends', async (req, res) => {
    const {
      institute_name,
      branch_name,
      quota,
      seat_type,
      gender = 'Gender-Neutral',
      is_preparatory = false,
    } = req.body ?? {};
    if (!institute_name || !branch_name) {
      res.status(400).json({ error: 'institute_name and branch_name are required.' });
      return;
    }

    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          `SELECT year, round_no, opening_rank, closing_rank
           FROM public.college_cutoffs
           WHERE lower(institute_name) = lower($1)
             AND lower(branch_name) = lower($2)
             AND quota = $3
             AND seat_type = $4
             AND gender = $5
             AND is_preparatory = $6
           ORDER BY year ASC`,
          [
            String(institute_name).trim(),
            String(branch_name).trim(),
            quota || 'OS',
            seat_type || 'OPEN',
            gender,
            Boolean(is_preparatory),
          ]
        );
        const byYear = new Map(result.rows.map((r) => [Number(r.year), r]));
        const trend = [2021, 2022, 2023, 2024, 2025].map((yr) => {
          const found = byYear.get(yr);
          return found
            ? {
                year: yr,
                round_no: Number(found.round_no),
                opening_rank: Number(found.opening_rank),
                closing_rank: Number(found.closing_rank),
                available: true,
              }
            : { year: yr, round_no: null, opening_rank: null, closing_rank: null, available: false };
        });
        res.json({ configured: true, source: 'database', trend });
        return;
      } catch (err) {
        console.error('PostgreSQL josaa-trends error:', err);
      }
    }

    const archive = getJosaaArchive();
    if (!archive) {
      res.json({ configured: false, trend: [] });
      return;
    }
    const trend = getFiveYearTrendForProgram(archive.rows, {
      institute_name,
      branch_name,
      quota,
      seat_type,
      gender,
      is_preparatory: Boolean(is_preparatory),
    });
    res.json({ configured: true, source: 'josaa_archive', trend });
  });

  // Official JoSAA CSV Export (?year=2025 | 2024 | 2023 | 2022 | 2021 | all)
  app.get('/api/data/josaa-export', async (req, res) => {
    const yearParam = String(req.query.year || '2025').trim().toLowerCase();
    const validYears = new Set(['2021', '2022', '2023', '2024', '2025']);
    const filterYear = validYears.has(yearParam) ? Number(yearParam) : null;

    let rows: Array<Record<string, unknown>> = [];
    const pool = getPgPool();
    if (pool) {
      try {
        const result = filterYear
          ? await pool.query(
              `SELECT year, round_no, exam_type, institute_name, COALESCE(state, '') AS state,
                      branch_name, quota, seat_type, gender, opening_rank, closing_rank, is_preparatory
               FROM public.college_cutoffs WHERE year = $1 ORDER BY institute_name, branch_name`,
              [filterYear]
            )
          : await pool.query(
              `SELECT year, round_no, exam_type, institute_name, COALESCE(state, '') AS state,
                      branch_name, quota, seat_type, gender, opening_rank, closing_rank, is_preparatory
               FROM public.college_cutoffs ORDER BY year DESC, institute_name, branch_name`
            );
        rows = result.rows;
      } catch (err) {
        console.error('PostgreSQL josaa-export error:', err);
      }
    }

    if (rows.length === 0) {
      const archive = getJosaaArchive();
      if (!archive) {
        res.status(404).json({ error: 'JoSAA archive dataset not available.' });
        return;
      }
      rows = filterYear
        ? archive.rows.filter((r) => r.year === filterYear)
        : archive.rows;
    }

    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const filename = filterYear
      ? `josaa_official_cutoffs_${filterYear}.csv`
      : 'josaa_official_cutoffs_2021_2025.csv';

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const header =
      'Year,Round,Exam Type,Institute,State,Academic Program,Quota,Seat Type,Gender,Opening Rank,Closing Rank,Is Preparatory\n';
    const lines = rows.map((r) =>
      [
        r.year,
        r.round_no,
        r.exam_type,
        r.institute_name,
        r.state,
        r.branch_name,
        r.quota,
        r.seat_type,
        r.gender,
        r.opening_rank,
        r.closing_rank,
        r.is_preparatory ? 'Yes' : 'No',
      ]
        .map(escapeCsv)
        .join(',')
    );
    res.send(header + lines.join('\n'));
  });

  // JoSAA Predictions with Calibrated 5-Year Statistical Probability
  app.post('/api/data/predictions', async (req, res) => {
    const {
      rank,
      examType = 'JEE Main',
      category = 'OPEN',
      quota = 'OS',
      gender = 'Gender-Neutral',
      isPreparatoryRank = false,
      state = '',
      year = 2025,
    } = req.body ?? {};

    const userRankInt = parseInt(String(rank), 10);
    if (Number.isNaN(userRankInt) || userRankInt <= 0) {
      res.status(400).json({ error: 'Invalid rank' });
      return;
    }

    const minClosing = Math.max(1, Math.round(userRankInt * 0.72));

    const pool = getPgPool();
    if (pool) {
      try {
        const params: unknown[] = [
          Number(year),
          examType,
          category,
          Boolean(isPreparatoryRank),
          minClosing,
        ];
        let sql = `
          SELECT c.id, c.institute_name, c.branch_name, c.quota, c.seat_type, c.gender,
                 c.opening_rank, c.closing_rank, c.year, c.round_no, c.is_preparatory, c.exam_type,
                 COALESCE(c.state, '') AS state,
                 s.years_observed, s.mean_closing_rank, s.stddev_closing_rank,
                 s.weighted_closing_rank, s.yoy_slope, s.projected_closing_rank,
                 s.volatility_pct, s.confidence_tier, s.history_json
          FROM public.college_cutoffs c
          LEFT JOIN public.program_cutoff_stats s
            ON s.exam_type = c.exam_type
           AND s.institute_name = c.institute_name
           AND s.branch_name = c.branch_name
           AND s.quota = c.quota
           AND s.seat_type = c.seat_type
           AND s.gender = c.gender
           AND s.is_preparatory = c.is_preparatory
          WHERE c.year = $1
            AND c.exam_type = $2
            AND c.seat_type = $3
            AND c.is_preparatory = $4
            AND GREATEST(c.closing_rank, COALESCE(s.projected_closing_rank, c.closing_rank)) >= $5
        `;
        if (state && quota === 'HS') {
          params.push(state, 'HS');
          sql += ` AND lower(COALESCE(c.state, '')) = lower($${params.length - 1}) AND c.quota = $${params.length}`;
        } else if (state && quota === 'OS') {
          params.push(state, 'OS');
          sql += ` AND lower(COALESCE(c.state, '')) <> lower($${params.length - 1}) AND c.quota = $${params.length}`;
        } else if (quota) {
          params.push(quota);
          sql += ` AND c.quota = $${params.length}`;
        }
        if (gender) {
          params.push(gender);
          sql += ` AND c.gender = $${params.length}`;
        }
        sql += ' ORDER BY c.closing_rank ASC LIMIT 250';

        const result = await pool.query(sql, params);
        const enriched = result.rows.map((r) => {
          const prob = calculateCalibratedProbability(userRankInt, r, r.closing_rank);
          return {
            ...r,
            probabilityPct: prob.probabilityPct,
            probabilityLabel: prob.label,
            probabilityTone: prob.tone,
            confidenceTier: prob.confidenceTier,
            projectedClosing: prob.projectedClosing,
            volatilityPct: prob.volatilityPct,
            yearsObserved: prob.yearsObserved,
            yoySlope: Number(r.yoy_slope || 0),
          };
        });
        res.json({ configured: true, source: 'database', data: enriched });
        return;
      } catch (err) {
        console.error('PostgreSQL predictions error:', err);
      }
    }

    const archive = getJosaaArchive();
    if (archive) {
      const matches = queryJosaaArchiveRows(archive.rows, {
        rank: userRankInt,
        year: Number(year),
        examType,
        category,
        quota,
        gender,
        isPreparatoryRank: Boolean(isPreparatoryRank),
        state,
        limit: 250,
      });
      const enriched = matches.map((r) => {
        const stat = archive.statsByKey.get(buildProgramKey(r));
        const prob = calculateCalibratedProbability(userRankInt, stat, r.closing_rank);
        return {
          ...r,
          probabilityPct: prob.probabilityPct,
          probabilityLabel: prob.label,
          probabilityTone: prob.tone,
          confidenceTier: prob.confidenceTier,
          projectedClosing: prob.projectedClosing,
          volatilityPct: prob.volatilityPct,
          yearsObserved: prob.yearsObserved,
          yoySlope: Number(stat?.yoy_slope || 0),
          history_json: stat?.history_json || [],
        };
      });
      res.json({ configured: true, source: 'josaa_archive', data: enriched });
      return;
    }

    res.json({ configured: false, data: [] });
  });

  app.post('/api/data/csab-predictions', async (req, res) => {
    const {
      rank,
      category = 'OPEN',
      quota = 'OS',
      gender = 'Gender-Neutral',
      year = 2024,
      round = 2,
    } = req.body ?? {};
    const userRankInt = parseInt(String(rank), 10);
    if (Number.isNaN(userRankInt) || userRankInt <= 0) {
      res.status(400).json({ error: 'Invalid rank' });
      return;
    }

    const pool = getPgPool();
    if (pool) {
      try {
        const params: unknown[] = [year, round, category, Math.max(1, userRankInt - 1000)];
        let sql = `
          SELECT institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, id
          FROM public.csab_college_cutoffs
          WHERE year = $1 AND round_no = $2 AND seat_type = $3 AND closing_rank >= $4
        `;
        if (quota) {
          params.push(quota);
          sql += ` AND quota = $${params.length}`;
        }
        if (gender) {
          params.push(gender);
          sql += ` AND gender = $${params.length}`;
        }
        sql += ' ORDER BY closing_rank ASC LIMIT 200';

        const result = await pool.query(sql, params);
        res.json({ configured: true, source: 'database', data: result.rows });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL CSAB error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        let query = sb
          .from('csab_college_cutoffs')
          .select(
            'institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, id'
          )
          .eq('year', year)
          .eq('round_no', round)
          .eq('seat_type', category)
          .gte('closing_rank', Math.max(1, userRankInt - 1000));
        if (quota) query = query.eq('quota', quota);
        if (gender) query = query.eq('gender', gender);
        const { data, error } = await query.order('closing_rank', { ascending: true }).limit(200);
        if (!error && Array.isArray(data)) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
      } catch (err) {
        console.error('Supabase CSAB error:', err);
      }
    }

    res.json({ configured: false, data: [] });
  });

  app.get('/api/data/mentors', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT id, name, profile_image_path, branch, state, google_form_link_1_to_1, group_guidance_link, linkedin_url FROM public.mentors WHERE active = true ORDER BY sort_order ASC'
        );
        const mentors = result.rows.map((row) => ({
          ...row,
          profile_image_url: buildMentorImageUrl(row.profile_image_path),
        }));
        res.json({ configured: true, source: 'database', data: mentors });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL mentors error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('mentors')
          .select(
            'id, name, profile_image_path, branch, state, google_form_link_1_to_1, group_guidance_link, linkedin_url'
          )
          .eq('active', true)
          .order('sort_order', { ascending: true });
        if (!error && Array.isArray(data)) {
          const mentors = data.map((row) => ({
            ...row,
            profile_image_url: buildMentorImageUrl(row.profile_image_path),
          }));
          res.json({ configured: true, source: 'supabase', data: mentors });
          return;
        }
      } catch (err) {
        console.error('Supabase mentors error:', err);
      }
    }

    res.json({ configured: false, data: [] });
  });

  app.get('/api/data/documents', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          "SELECT id, title, description, link, category FROM public.document WHERE category = 'JoSAA' ORDER BY id ASC"
        );
        res.json({ configured: true, source: 'database', data: result.rows });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL documents error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('document')
          .select('id, title, description, link, category')
          .eq('category', 'JoSAA')
          .order('id', { ascending: true });
        if (!error && Array.isArray(data)) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
      } catch (err) {
        console.error('Supabase documents error:', err);
      }
    }

    res.json({ configured: false, data: [] });
  });

  app.get('/api/data/faqs', async (req, res) => {
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          "SELECT title, slug, page_type, language FROM public.content_pages WHERE language = $1 AND page_type IN ('faq', 'guide') ORDER BY title ASC",
          [language]
        );
        res.json({ configured: true, source: 'database', data: result.rows });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL faqs error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('content_pages')
          .select('title, slug, page_type, language')
          .eq('language', language)
          .in('page_type', ['faq', 'guide'])
          .order('title', { ascending: true });
        if (!error && Array.isArray(data)) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
      } catch (err) {
        console.error('Supabase faqs error:', err);
      }
    }

    res.json({ configured: false, data: [] });
  });

  app.get('/api/data/content/:slug', async (req, res) => {
    const { slug } = req.params;
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT title, content_markdown, language, page_type FROM public.content_pages WHERE slug = $1 AND language = $2 LIMIT 1',
          [slug, language]
        );
        if (result.rows.length > 0) {
          res.json({ configured: true, source: 'database', data: result.rows[0] });
          return;
        }
        if (language !== 'en') {
          const enRes = await pool.query(
            "SELECT title, content_markdown, language, page_type FROM public.content_pages WHERE slug = $1 AND language = 'en' LIMIT 1",
            [slug]
          );
          if (enRes.rows.length > 0) {
            res.json({ configured: true, source: 'database', data: enRes.rows[0] });
            return;
          }
        }
        res.json({ configured: true, source: 'database', data: null });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL content error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data } = await sb
          .from('content_pages')
          .select('title, content_markdown, language, page_type')
          .eq('slug', slug)
          .eq('language', language)
          .limit(1)
          .maybeSingle();
        if (data) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
        if (language !== 'en') {
          const { data: enData } = await sb
            .from('content_pages')
            .select('title, content_markdown, language, page_type')
            .eq('slug', slug)
            .eq('language', 'en')
            .limit(1)
            .maybeSingle();
          if (enData) {
            res.json({ configured: true, source: 'supabase', data: enData });
            return;
          }
        }
        res.json({ configured: true, source: 'supabase', data: null });
        return;
      } catch (err) {
        console.error('Supabase content error:', err);
      }
    }

    res.json({ configured: false, data: null });
  });

  app.get('/api/data/fixed-responses', async (req, res) => {
    const topicId = typeof req.query.topic_id === 'string' ? req.query.topic_id : '';
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    if (!topicId) {
      res.status(400).json({ error: 'topic_id is required.' });
      return;
    }

    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT answer_text, related_content_slug, language FROM public.fixed_responses WHERE topic_id = $1 AND language = $2 LIMIT 1',
          [topicId, language]
        );
        if (result.rows.length > 0) {
          res.json({ configured: true, source: 'database', data: result.rows[0] });
          return;
        }
        if (language !== 'en') {
          const enRes = await pool.query(
            "SELECT answer_text, related_content_slug, language FROM public.fixed_responses WHERE topic_id = $1 AND language = 'en' LIMIT 1",
            [topicId]
          );
          if (enRes.rows.length > 0) {
            res.json({ configured: true, source: 'database', data: enRes.rows[0] });
            return;
          }
        }
        res.json({ configured: true, source: 'database', data: null });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL fixed-responses error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data } = await sb
          .from('fixed_responses')
          .select('answer_text, related_content_slug, language')
          .eq('topic_id', topicId)
          .eq('language', language)
          .limit(1)
          .maybeSingle();
        if (data) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
        if (language !== 'en') {
          const { data: enData } = await sb
            .from('fixed_responses')
            .select('answer_text, related_content_slug, language')
            .eq('topic_id', topicId)
            .eq('language', 'en')
            .limit(1)
            .maybeSingle();
          if (enData) {
            res.json({ configured: true, source: 'supabase', data: enData });
            return;
          }
        }
        res.json({ configured: true, source: 'supabase', data: null });
        return;
      } catch (err) {
        console.error('Supabase fixed-responses error:', err);
      }
    }

    res.json({ configured: false, data: null });
  });

  app.get('/api/data/how-to-use', async (req, res) => {
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT language_code, title, content_markdown FROM public.how_to_use_page_translations WHERE language_code = $1 LIMIT 1',
          [language]
        );
        if (result.rows.length > 0) {
          res.json({ configured: true, source: 'database', data: result.rows[0] });
          return;
        }
        const fallback = await pool.query(
          "SELECT language_code, title, content_markdown FROM public.how_to_use_page_translations WHERE language_code = 'en' LIMIT 1"
        );
        res.json({ configured: true, source: 'database', data: fallback.rows[0] || null });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL how-to-use error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data } = await sb
          .from('how_to_use_page_translations')
          .select('language_code, title, content_markdown')
          .eq('language_code', language)
          .limit(1)
          .maybeSingle();
        if (data) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
        const { data: enData } = await sb
          .from('how_to_use_page_translations')
          .select('language_code, title, content_markdown')
          .eq('language_code', 'en')
          .limit(1)
          .maybeSingle();
        res.json({ configured: true, source: 'supabase', data: enData || null });
        return;
      } catch (err) {
        console.error('Supabase how-to-use error:', err);
      }
    }

    res.json({ configured: false, data: null });
  });

  app.get('/api/data/static-page/:identifier', async (req, res) => {
    const { identifier } = req.params;
    const language = typeof req.query.language === 'string' ? req.query.language : 'en';
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT page_identifier, language_code, title, content_markdown FROM public.static_page_content WHERE page_identifier = $1 AND language_code = $2 LIMIT 1',
          [identifier, language]
        );
        if (result.rows.length > 0) {
          res.json({ configured: true, source: 'database', data: result.rows[0] });
          return;
        }
        const fallback = await pool.query(
          "SELECT page_identifier, language_code, title, content_markdown FROM public.static_page_content WHERE page_identifier = $1 AND language_code = 'en' LIMIT 1",
          [identifier]
        );
        res.json({ configured: true, source: 'database', data: fallback.rows[0] || null });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL static-page error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data } = await sb
          .from('static_page_content')
          .select('page_identifier, language_code, title, content_markdown')
          .eq('page_identifier', identifier)
          .eq('language_code', language)
          .limit(1)
          .maybeSingle();
        if (data) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
        const { data: enData } = await sb
          .from('static_page_content')
          .select('page_identifier, language_code, title, content_markdown')
          .eq('page_identifier', identifier)
          .eq('language_code', 'en')
          .limit(1)
          .maybeSingle();
        res.json({ configured: true, source: 'supabase', data: enData || null });
        return;
      } catch (err) {
        console.error('Supabase static-page error:', err);
      }
    }

    res.json({ configured: false, data: null });
  });

  app.get('/api/data/preference-guides', async (_req, res) => {
    const pool = getPgPool();
    if (pool) {
      try {
        const result = await pool.query(
          'SELECT id, slug, title, category, exam_type, summary, highlights, related_slug, sort_order FROM public.preference_guides WHERE active = true ORDER BY sort_order ASC'
        );
        res.json({ configured: true, source: 'database', data: result.rows });
        return;
      } catch (err) {
        markPgTemporarilyUnavailable();
        console.error('PostgreSQL preference-guides error:', err);
      }
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb
          .from('preference_guides')
          .select('id, slug, title, category, exam_type, summary, highlights, related_slug, sort_order')
          .eq('active', true)
          .order('sort_order', { ascending: true });
        if (!error && Array.isArray(data)) {
          res.json({ configured: true, source: 'supabase', data });
          return;
        }
      } catch (err) {
        console.error('Supabase preference-guides error:', err);
      }
    }

    res.json({ configured: false, data: [] });
  });

  app.get('/api/data/merchandise', async (_req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
      const result = await pool.query(
        'SELECT id, slug, name, category, price_inr, description, sizes, image_url, in_stock FROM public.merchandise_items WHERE in_stock = true ORDER BY sort_order ASC'
      );
      res.json({ configured: true, source: 'database', data: result.rows });
    } catch (err) {
      console.error('PostgreSQL merchandise error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.post('/api/data/merchandise/preorder', async (req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.status(503).json({
        error: 'Database is not connected. Add DATABASE_URL in Settings > Secrets to save pre-orders.',
      });
      return;
    }
    try {
      const { studentEmail, items } = req.body ?? {};
      const email = typeof studentEmail === 'string' ? studentEmail.trim() : '';
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid student email address.' });
        return;
      }
      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Your gear bag is empty.' });
        return;
      }

      // Compute verified server-side prices directly from merchandise_items
      const slugs = items
        .map((it) => (typeof it?.slug === 'string' ? it.slug : ''))
        .filter(Boolean);
      if (slugs.length === 0) {
        res.status(400).json({ error: 'Invalid merchandise items.' });
        return;
      }

      const catalog = await pool.query(
        'SELECT slug, name, price_inr FROM public.merchandise_items WHERE slug = ANY($1::text[]) AND in_stock = true',
        [slugs]
      );
      const priceMap = new Map(catalog.rows.map((r) => [r.slug, r]));

      const verifiedItems = [];
      let totalInr = 0;
      for (const it of items) {
        const product = priceMap.get(it.slug);
        const qty = Math.max(1, Math.min(20, parseInt(String(it.qty || 1), 10) || 1));
        if (!product) continue;
        verifiedItems.push({
          slug: product.slug,
          name: product.name,
          size: typeof it.size === 'string' ? it.size.slice(0, 32) : '',
          qty,
          unit_price_inr: Number(product.price_inr),
        });
        totalInr += Number(product.price_inr) * qty;
      }

      if (verifiedItems.length === 0) {
        res.status(400).json({ error: 'No valid in-stock items found in your bag.' });
        return;
      }

      const inserted = await pool.query(
        `INSERT INTO public.merchandise_preorders (student_email, items_json, total_inr, status)
         VALUES ($1, $2::jsonb, $3, 'reserved')
         RETURNING id, created_at`,
        [email, JSON.stringify(verifiedItems), totalInr]
      );

      res.status(201).json({
        ok: true,
        orderId: inserted.rows[0].id,
        totalInr,
        createdAt: inserted.rows[0].created_at,
      });
    } catch (err) {
      console.error('PostgreSQL preorder error:', err);
      res.status(500).json({ error: 'Unable to save pre-order right now. Please try again.' });
    }
  });

  // Mount Vite middleware in dev, or serve dist in prod
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.warn(`Guruvela server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Guruvela server:', err);
  process.exit(1);
});

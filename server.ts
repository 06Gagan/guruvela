import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import pg from 'pg';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Lazy PostgreSQL pool (used only if DATABASE_URL is configured in Secrets)
let pgPool: pg.Pool | null = null;
function getPgPool(): pg.Pool | null {
  if (pgPool) return pgPool;
  const connStr = process.env.DATABASE_URL;
  if (!connStr) return null;
  try {
    pgPool = new Pool({
      connectionString: connStr,
      ssl: connStr.includes('localhost') || connStr.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
      connectionTimeoutMillis: 5000,
      max: 5,
    });
    return pgPool;
  } catch (err) {
    console.error('PostgreSQL pool init failed:', err);
    return null;
  }
}

function isPlaceholderKey(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length < 10) return true;
  return /your[_-]|placeholder|example|replace[_-]me/i.test(trimmed);
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = !isPlaceholderKey(process.env.GEMINI_API_KEY)
    ? process.env.GEMINI_API_KEY!.trim()
    : !isPlaceholderKey(process.env.VITE_GEMINI_API_KEY)
      ? process.env.VITE_GEMINI_API_KEY!.trim()
      : '';
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const LANGUAGE_INSTRUCTIONS: Record<string, string> = {
  en: 'Respond in clear, concise, authoritative English.',
  'hi-en': 'Respond in natural, friendly Hinglish (Hindi written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
  'te-en': 'Respond in natural, friendly Tenglish (Telugu written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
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
      geminiConfigured: !isPlaceholderKey(process.env.GEMINI_API_KEY) || !isPlaceholderKey(process.env.VITE_GEMINI_API_KEY),
      databaseConfigured: Boolean(process.env.DATABASE_URL),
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
        res.status(503).json({
          error: 'Gemini API key is not configured on the server. Please select or add your GEMINI_API_KEY in Settings > Secrets.',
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

      // Ensure alternating roles and append current user message
      const normalizedContents: Array<{ role: string; parts: Array<{ text: string }> }> = [];
      for (const item of safeHistory) {
        if (normalizedContents.length === 0 && item.role === 'model') continue;
        if (normalizedContents.length > 0 && normalizedContents[normalizedContents.length - 1].role === item.role) {
          continue;
        }
        normalizedContents.push(item);
      }
      if (normalizedContents.length > 0 && normalizedContents[normalizedContents.length - 1].role === 'user') {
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
          error: 'Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
          code: 'API_KEY_INVALID',
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMsg)) {
        res.status(429).json({
          error: 'Rate limit reached on the Gemini API. Please wait a moment or switch to a billing-enabled key in Settings > Secrets.',
          code: 'RESOURCE_EXHAUSTED',
        });
        return;
      }
      if (status === 400 || status === 404) {
        res.status(status).json({
          error: 'Unable to process this request with the configured Gemini model. Please try again.',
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

  // Optional direct PostgreSQL data routes (active when DATABASE_URL is configured in Secrets)
  app.post('/api/data/predictions', async (req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
      const {
        rank,
        examType = 'JEE Main',
        category = 'OPEN',
        quota = 'OS',
        gender = 'Gender-Neutral',
        isPreparatoryRank = false,
        state = '',
        year = 2024,
        round = 6,
      } = req.body ?? {};
      const userRankInt = parseInt(String(rank), 10);
      if (Number.isNaN(userRankInt) || userRankInt <= 0) {
        res.status(400).json({ error: 'Invalid rank' });
        return;
      }

      const params: unknown[] = [year, round, examType, category, Boolean(isPreparatoryRank), Math.max(1, userRankInt - 500)];
      let sql = `
        SELECT institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, is_preparatory, id, exam_type
        FROM college_cutoffs
        WHERE year = $1 AND round_no = $2 AND exam_type = $3 AND seat_type = $4 AND is_preparatory = $5 AND closing_rank >= $6
      `;
      if (state && quota === 'HS') {
        params.push(state, 'HS');
        sql += ` AND state = $${params.length - 1} AND quota = $${params.length}`;
      } else if (state && quota === 'OS') {
        params.push(state, 'OS');
        sql += ` AND state <> $${params.length - 1} AND quota = $${params.length}`;
      } else if (quota) {
        params.push(quota);
        sql += ` AND quota = $${params.length}`;
      }
      if (gender) {
        params.push(gender);
        sql += ` AND gender = $${params.length}`;
      }
      sql += ' ORDER BY closing_rank ASC LIMIT 120';

      const result = await pool.query(sql, params);
      res.json({ configured: true, data: result.rows });
    } catch (err) {
      console.error('PostgreSQL predictions error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.post('/api/data/csab-predictions', async (req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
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

      const params: unknown[] = [year, round, category, Math.max(1, userRankInt - 1000)];
      let sql = `
        SELECT institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, id
        FROM csab_college_cutoffs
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
      sql += ' ORDER BY closing_rank ASC LIMIT 120';

      const result = await pool.query(sql, params);
      res.json({ configured: true, data: result.rows });
    } catch (err) {
      console.error('PostgreSQL CSAB error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.get('/api/data/mentors', async (_req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
      const result = await pool.query(
        'SELECT id, name, profile_image_path, branch, state, google_form_link_1_to_1, group_guidance_link, linkedin_url FROM mentors WHERE active = true ORDER BY sort_order ASC'
      );
      res.json({ configured: true, data: result.rows });
    } catch (err) {
      console.error('PostgreSQL mentors error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.get('/api/data/documents', async (_req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
      const result = await pool.query(
        "SELECT id, title, description, link, category FROM document WHERE category = 'JoSAA' ORDER BY title ASC"
      );
      res.json({ configured: true, data: result.rows });
    } catch (err) {
      console.error('PostgreSQL documents error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.get('/api/data/faqs', async (req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: [] });
      return;
    }
    try {
      const language = typeof req.query.language === 'string' ? req.query.language : 'en';
      const result = await pool.query(
        "SELECT title, slug, page_type, language FROM content_pages WHERE language = $1 AND page_type IN ('faq', 'guide') ORDER BY title ASC",
        [language]
      );
      res.json({ configured: true, data: result.rows });
    } catch (err) {
      console.error('PostgreSQL faqs error:', err);
      res.json({ configured: false, data: [] });
    }
  });

  app.get('/api/data/content/:slug', async (req, res) => {
    const pool = getPgPool();
    if (!pool) {
      res.json({ configured: false, data: null });
      return;
    }
    try {
      const { slug } = req.params;
      const language = typeof req.query.language === 'string' ? req.query.language : 'en';
      const result = await pool.query(
        'SELECT title, content_markdown, language, page_type FROM content_pages WHERE slug = $1 AND language = $2 LIMIT 1',
        [slug, language]
      );
      if (result.rows.length > 0) {
        res.json({ configured: true, data: result.rows[0] });
        return;
      }
      if (language !== 'en') {
        const enRes = await pool.query(
          "SELECT title, content_markdown, language, page_type FROM content_pages WHERE slug = $1 AND language = 'en' LIMIT 1",
          [slug]
        );
        if (enRes.rows.length > 0) {
          res.json({ configured: true, data: enRes.rows[0] });
          return;
        }
      }
      res.json({ configured: true, data: null });
    } catch (err) {
      console.error('PostgreSQL content error:', err);
      res.json({ configured: false, data: null });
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

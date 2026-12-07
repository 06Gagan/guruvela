// scripts/syncSupabaseDatabase.mjs
// Idempotent schema migration + data loader for Supabase PostgreSQL.
// Reads connection URI from process.env.DATABASE_URL (never hardcoded).
//
// Actions performed:
// 1. Adds `state` column & query indexes to `college_cutoffs` and `csab_college_cutoffs`.
// 2. Replaces/synchronizes `college_cutoffs` with all 52,480 official 2021-2025 JoSAA rows.
// 3. Creates & populates `program_cutoff_stats` (5-year mean, stddev, slope, projected cutoff, history_json).
// 4. Runs walk-forward backtest (2021-2024 -> 2025) and stores metrics in `probability_model_validations`.
// 5. Creates & seeds `preference_guides`, `merchandise_items`, and `merchandise_preorders` tables
//    so zero website content is hardcoded in the frontend.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import {
  unpackJosaaArchive,
  inferInstituteState,
  inferInstituteType,
} from '../src/lib/josaaParser.js';
import {
  computeProgramStatsFromRows,
  runHistoricalBacktest,
} from '../src/lib/probabilityEngine.js';

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function buildClientConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost')
        ? false
        : { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    };
  }
  if (process.env.PGHOST && process.env.PGPASSWORD) {
    return {
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT || 5432),
      database: process.env.PGDATABASE || 'postgres',
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    };
  }
  throw new Error('DATABASE_URL (or PGHOST + PGPASSWORD) environment variable is required.');
}

const PREFERENCE_GUIDES_SEED = [
  {
    slug: 'top-iit-cs-circuital-order',
    title: 'IIT Computer Science & Circuital Branch Order',
    category: 'IITs',
    exam_type: 'JEE Advanced',
    summary:
      'Structured preference matrix balancing old IIT brand equity, research labs, placement outcomes, and circuital vs. non-circuital branch trade-offs.',
    highlights: [
      'Old IITs (Bombay, Delhi, Madras, Kanpur, Kharagpur, Roorkee, Guwahati) circuital sequencing',
      '2nd-Gen IIT CSE vs. Old IIT Electrical/Mechanical decision framework',
      'Dual-degree (B.Tech + M.Tech) vs. 4-year B.Tech exit flexibility',
    ],
    related_slug: 'josaa-faq-guide',
    sort_order: 1,
  },
  {
    slug: 'nit-tier-benchmark-matrix',
    title: 'NIT Tier-1, Tier-2 & Home State Preference Matrix',
    category: 'NITs',
    exam_type: 'JEE Main',
    summary:
      'How to prioritize NIT Trichy, Surathkal, Warangal, Allahabad, Rourkela, Calicut, and Jaipur while leveraging Home State vs. Other State closing rank spreads.',
    highlights: [
      'Home State advantage calculation across all 31 NITs & IIEST Shibpur',
      'Core branches (ECE, EE, Mechanical) at top NITs vs. CSE at newer NITs',
      'Avoiding lock-in mistakes between Float and Slide across JoSAA rounds',
    ],
    related_slug: 'josaa-faq-guide',
    sort_order: 2,
  },
  {
    slug: 'iiit-coding-ecosystem-guide',
    title: 'IIITs & Coding-Focused Programs Guide',
    category: 'IIITs',
    exam_type: 'JEE Main',
    summary:
      'Comparing IIIT Allahabad, Gwalior, Lucknow, Jabalpur, Kancheepuram, and newer PPP IIITs on curriculum, fee structures, campus maturity, and software placements.',
    highlights: [
      'Centrally funded IIITs vs. PPP-mode IIIT fee & hostel comparison',
      'IT, Data Science, and AI specializations newly introduced in 2025–26',
      'When to rank a top IIIT CSE above mid-tier NIT core branches',
    ],
    related_slug: 'newly-introduced-branches-josaa-csab-2025-26',
    sort_order: 3,
  },
  {
    slug: 'csab-special-round-playbook',
    title: 'CSAB Special Round Vacancy & Risk Playbook',
    category: 'CSAB',
    exam_type: 'JEE Main',
    summary:
      'Step-by-step choice ordering strategy for CSAB Special Rounds to target vacant NIT/IIIT/GFTI seats without forfeiting an already secured JoSAA allotment.',
    highlights: [
      'Only place choices strictly superior to your held JoSAA seat',
      'Interpreting vacant seat matrices and historical CSAB rank extensions',
      'Fee transfer, Surrender, and Withdraw rules between CSAB Round 1 and Round 2',
    ],
    related_slug: 'josaa-document-checklist',
    sort_order: 4,
  },
];

const MERCHANDISE_SEED = [
  {
    slug: 'classic-scholar-hoodie',
    name: 'Classic Scholar Hoodie',
    category: 'Apparel',
    price_inr: 1499,
    description:
      'Heavyweight combed cotton pullover hoodie in deep academic navy. Built for late-night study sessions and winter campuses.',
    sizes: ['S', 'M', 'L', 'XL'],
    image_url: null,
    in_stock: true,
    sort_order: 1,
  },
  {
    slug: 'strategy-notebook',
    name: 'Strategy Notebook',
    category: 'Stationery',
    price_inr: 499,
    description:
      'Hardcover dot-grid notebook with 120gsm pages designed for mapping out JEE preference lists, mock analyses, and counseling deadlines.',
    sizes: ['A5 Standard'],
    image_url: null,
    in_stock: true,
    sort_order: 2,
  },
  {
    slug: 'campus-insulated-flask',
    name: 'Campus Insulated Flask',
    category: 'Accessories',
    price_inr: 899,
    description:
      'Double-wall matte navy stainless steel flask (750ml) engineered to keep drinks hot or cold through 12-hour library sprints.',
    sizes: ['750 ml'],
    image_url: null,
    in_stock: true,
    sort_order: 3,
  },
];

async function batchInsert(client, table, columns, rows, batchSize = 500, conflictClause = '') {
  for (let i = 0; i < rows.length; i += batchSize) {
    const slice = rows.slice(i, i + batchSize);
    const values = [];
    const placeholders = slice.map((row, rIdx) => {
      const base = rIdx * columns.length;
      const rowPlaceholders = columns.map((_, cIdx) => `$${base + cIdx + 1}`);
      values.push(...row);
      return `(${rowPlaceholders.join(',')})`;
    });
    const sql = `INSERT INTO public.${table} (${columns.join(', ')}) VALUES ${placeholders.join(', ')} ${conflictClause}`;
    await client.query(sql, values);
  }
}

async function main() {
  const archivePath = path.join(ROOT_DIR, 'data', 'josaa_cutoffs_2021_2025.json');
  const packed = JSON.parse(await fs.readFile(archivePath, 'utf8'));
  const allRows = unpackJosaaArchive(packed);
  console.log(`Loaded ${allRows.length} official JoSAA rows (2021-2025) from archive.`);

  const client = new Client(buildClientConfig());
  await client.connect();
  console.log('Connected to Supabase PostgreSQL.');

  try {
    // 1. Schema enhancements on existing tables + new statistical/content tables
    await client.query(`
      ALTER TABLE public.college_cutoffs ADD COLUMN IF NOT EXISTS state text;
      ALTER TABLE public.csab_college_cutoffs ADD COLUMN IF NOT EXISTS state text;

      CREATE TABLE IF NOT EXISTS public.program_cutoff_stats (
        id bigserial PRIMARY KEY,
        exam_type text NOT NULL,
        institute_name text NOT NULL,
        institute_type text NOT NULL,
        state text NOT NULL DEFAULT '',
        branch_name text NOT NULL,
        quota text NOT NULL,
        seat_type text NOT NULL,
        gender text NOT NULL,
        is_preparatory boolean NOT NULL DEFAULT false,
        years_observed integer NOT NULL,
        latest_year integer NOT NULL,
        latest_round integer NOT NULL,
        latest_opening_rank integer NOT NULL,
        latest_closing_rank integer NOT NULL,
        min_closing_rank integer NOT NULL,
        max_closing_rank integer NOT NULL,
        mean_closing_rank numeric(10,2) NOT NULL,
        stddev_closing_rank numeric(10,2) NOT NULL,
        weighted_closing_rank numeric(10,2) NOT NULL,
        yoy_slope numeric(10,2) NOT NULL,
        projected_closing_rank integer NOT NULL,
        volatility_pct numeric(6,2) NOT NULL,
        confidence_tier text NOT NULL,
        history_json jsonb NOT NULL DEFAULT '[]'::jsonb,
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT uq_program_cutoff_stats UNIQUE (exam_type, institute_name, branch_name, quota, seat_type, gender, is_preparatory)
      );

      CREATE TABLE IF NOT EXISTS public.probability_model_validations (
        id bigserial PRIMARY KEY,
        model_version text NOT NULL UNIQUE,
        train_years text NOT NULL,
        test_year integer NOT NULL,
        programs_evaluated integer NOT NULL,
        predictions_evaluated integer NOT NULL,
        accuracy_pct numeric(6,2) NOT NULL,
        brier_score numeric(6,4) NOT NULL,
        ece_pct numeric(6,2) NOT NULL,
        calibration_bands jsonb NOT NULL DEFAULT '[]'::jsonb,
        evaluated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.preference_guides (
        id bigserial PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        title text NOT NULL,
        category text NOT NULL,
        exam_type text NOT NULL,
        summary text NOT NULL,
        highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
        related_slug text,
        sort_order integer NOT NULL DEFAULT 0,
        active boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.merchandise_items (
        id bigserial PRIMARY KEY,
        slug text NOT NULL UNIQUE,
        name text NOT NULL,
        category text NOT NULL,
        price_inr integer NOT NULL,
        description text NOT NULL,
        sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
        image_url text,
        in_stock boolean NOT NULL DEFAULT true,
        sort_order integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS public.merchandise_preorders (
        id bigserial PRIMARY KEY,
        student_email text NOT NULL,
        items_json jsonb NOT NULL,
        total_inr integer NOT NULL,
        status text NOT NULL DEFAULT 'reserved',
        created_at timestamptz NOT NULL DEFAULT now()
      );
    `);

    // Enable RLS + public read policies matching Supabase conventions
    await client.query(`
      ALTER TABLE public.program_cutoff_stats ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.probability_model_validations ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.preference_guides ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.merchandise_items ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.merchandise_preorders ENABLE ROW LEVEL SECURITY;

      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='program_cutoff_stats' AND policyname='Allow public read program_cutoff_stats') THEN
          CREATE POLICY "Allow public read program_cutoff_stats" ON public.program_cutoff_stats FOR SELECT USING (true);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='probability_model_validations' AND policyname='Allow public read probability_model_validations') THEN
          CREATE POLICY "Allow public read probability_model_validations" ON public.probability_model_validations FOR SELECT USING (true);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='preference_guides' AND policyname='Allow public read preference_guides') THEN
          CREATE POLICY "Allow public read preference_guides" ON public.preference_guides FOR SELECT USING (true);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='merchandise_items' AND policyname='Allow public read merchandise_items') THEN
          CREATE POLICY "Allow public read merchandise_items" ON public.merchandise_items FOR SELECT USING (true);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='merchandise_preorders' AND policyname='Allow public insert merchandise_preorders') THEN
          CREATE POLICY "Allow public insert merchandise_preorders" ON public.merchandise_preorders FOR INSERT WITH CHECK (true);
        END IF;
      END$$;
    `);
    console.log('Schema & RLS policies verified.');

    // 2. Synchronize college_cutoffs with all 52,480 normalized 2021-2025 official rows
    await client.query('BEGIN');
    await client.query('DELETE FROM public.college_cutoffs WHERE year IN (2021, 2022, 2023, 2024, 2025)');

    const cutoffTuples = allRows.map((r) => [
      r.year,
      r.round_no,
      r.exam_type,
      r.institute_name,
      inferInstituteType(r.institute_name),
      r.state || inferInstituteState(r.institute_name) || '',
      r.branch_name,
      r.quota,
      r.seat_type,
      r.gender,
      r.opening_rank,
      r.closing_rank,
      Boolean(r.is_preparatory),
    ]);

    await batchInsert(
      client,
      'college_cutoffs',
      [
        'year',
        'round_no',
        'exam_type',
        'institute_name',
        'institute_type',
        'state',
        'branch_name',
        'quota',
        'seat_type',
        'gender',
        'opening_rank',
        'closing_rank',
        'is_preparatory',
      ],
      cutoffTuples,
      500
    );
    await client.query('COMMIT');
    console.log(`Inserted ${cutoffTuples.length} official 2021-2025 rows into public.college_cutoffs.`);

    // Backfill state on csab_college_cutoffs
    const csabInsts = await client.query(
      'SELECT DISTINCT institute_name FROM public.csab_college_cutoffs WHERE state IS NULL OR state = \'\''
    );
    for (const row of csabInsts.rows) {
      const inferred = inferInstituteState(row.institute_name);
      if (inferred) {
        await client.query(
          'UPDATE public.csab_college_cutoffs SET state = $1 WHERE institute_name = $2',
          [inferred, row.institute_name]
        );
      }
    }
    console.log(`Backfilled state for ${csabInsts.rows.length} CSAB institutes.`);

    // 3. Compute & populate program_cutoff_stats (5-year statistical volatility & projection)
    const programStats = computeProgramStatsFromRows(allRows);
    await client.query('BEGIN');
    await client.query('TRUNCATE TABLE public.program_cutoff_stats RESTART IDENTITY');
    const statTuples = programStats.map((s) => [
      s.exam_type,
      s.institute_name,
      s.institute_type,
      s.state,
      s.branch_name,
      s.quota,
      s.seat_type,
      s.gender,
      s.is_preparatory,
      s.years_observed,
      s.latest_year,
      s.latest_round,
      s.latest_opening_rank,
      s.latest_closing_rank,
      s.min_closing_rank,
      s.max_closing_rank,
      s.mean_closing_rank,
      s.stddev_closing_rank,
      s.weighted_closing_rank,
      s.yoy_slope,
      s.projected_closing_rank,
      s.volatility_pct,
      s.confidence_tier,
      JSON.stringify(s.history_json),
    ]);

    await batchInsert(
      client,
      'program_cutoff_stats',
      [
        'exam_type',
        'institute_name',
        'institute_type',
        'state',
        'branch_name',
        'quota',
        'seat_type',
        'gender',
        'is_preparatory',
        'years_observed',
        'latest_year',
        'latest_round',
        'latest_opening_rank',
        'latest_closing_rank',
        'min_closing_rank',
        'max_closing_rank',
        'mean_closing_rank',
        'stddev_closing_rank',
        'weighted_closing_rank',
        'yoy_slope',
        'projected_closing_rank',
        'volatility_pct',
        'confidence_tier',
        'history_json',
      ],
      statTuples,
      400
    );
    await client.query('COMMIT');
    console.log(`Populated ${statTuples.length} 5-year statistical profiles in public.program_cutoff_stats.`);

    // 4. Run walk-forward backtest (2021-2024 -> 2025) and persist validation metrics
    const backtest = runHistoricalBacktest(allRows, { trainMaxYear: 2024, testYear: 2025 });
    await client.query(
      `
      INSERT INTO public.probability_model_validations
        (model_version, train_years, test_year, programs_evaluated, predictions_evaluated, accuracy_pct, brier_score, ece_pct, calibration_bands, evaluated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, now())
      ON CONFLICT (model_version) DO UPDATE SET
        train_years = EXCLUDED.train_years,
        test_year = EXCLUDED.test_year,
        programs_evaluated = EXCLUDED.programs_evaluated,
        predictions_evaluated = EXCLUDED.predictions_evaluated,
        accuracy_pct = EXCLUDED.accuracy_pct,
        brier_score = EXCLUDED.brier_score,
        ece_pct = EXCLUDED.ece_pct,
        calibration_bands = EXCLUDED.calibration_bands,
        evaluated_at = now()
      `,
      [
        backtest.model_version,
        backtest.train_years,
        backtest.test_year,
        backtest.programs_evaluated,
        backtest.predictions_evaluated,
        backtest.accuracy_pct,
        backtest.brier_score,
        backtest.ece_pct,
        JSON.stringify(backtest.calibration_bands),
      ]
    );
    console.log('Backtest validation saved:', JSON.stringify(backtest, null, 2));

    // 5. Seed preference_guides and merchandise_items idempotently
    for (const guide of PREFERENCE_GUIDES_SEED) {
      await client.query(
        `
        INSERT INTO public.preference_guides
          (slug, title, category, exam_type, summary, highlights, related_slug, sort_order, active)
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, true)
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title,
          category = EXCLUDED.category,
          exam_type = EXCLUDED.exam_type,
          summary = EXCLUDED.summary,
          highlights = EXCLUDED.highlights,
          related_slug = EXCLUDED.related_slug,
          sort_order = EXCLUDED.sort_order
        `,
        [
          guide.slug,
          guide.title,
          guide.category,
          guide.exam_type,
          guide.summary,
          JSON.stringify(guide.highlights),
          guide.related_slug,
          guide.sort_order,
        ]
      );
    }

    for (const item of MERCHANDISE_SEED) {
      await client.query(
        `
        INSERT INTO public.merchandise_items
          (slug, name, category, price_inr, description, sizes, image_url, in_stock, sort_order)
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          price_inr = EXCLUDED.price_inr,
          description = EXCLUDED.description,
          sizes = EXCLUDED.sizes,
          in_stock = EXCLUDED.in_stock,
          sort_order = EXCLUDED.sort_order
        `,
        [
          item.slug,
          item.name,
          item.category,
          item.price_inr,
          item.description,
          JSON.stringify(item.sizes),
          item.image_url,
          item.in_stock,
          item.sort_order,
        ]
      );
    }
    console.log('Seeded preference_guides and merchandise_items in Supabase.');

    // 6. Create performance indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_college_cutoffs_lookup
        ON public.college_cutoffs (year, exam_type, seat_type, quota, gender, is_preparatory, closing_rank);
      CREATE INDEX IF NOT EXISTS idx_college_cutoffs_program
        ON public.college_cutoffs (institute_name, branch_name, quota, seat_type, gender, year);
      CREATE INDEX IF NOT EXISTS idx_program_stats_lookup
        ON public.program_cutoff_stats (exam_type, seat_type, quota, gender, is_preparatory, projected_closing_rank);
    `);
    console.log('Database indexes created.');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Supabase sync failed:', err);
  process.exit(1);
});

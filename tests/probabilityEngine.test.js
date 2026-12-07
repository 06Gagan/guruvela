// tests/probabilityEngine.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { unpackJosaaArchive } from '../src/lib/josaaParser.js';
import {
  computeProgramStatsFromRows,
  calculateCalibratedProbability,
  runHistoricalBacktest,
} from '../src/lib/probabilityEngine.js';

test('computeProgramStatsFromRows aggregates 5-year closing ranks with slope and confidence tier', () => {
  const sampleRows = [
    {
      exam_type: 'JEE Main',
      institute_name: 'NIT Trichy',
      institute_type: 'NIT',
      state: 'Tamil Nadu',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      year: 2021,
      round_no: 6,
      opening_rank: 300,
      closing_rank: 714,
    },
    {
      exam_type: 'JEE Main',
      institute_name: 'NIT Trichy',
      institute_type: 'NIT',
      state: 'Tamil Nadu',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      year: 2022,
      round_no: 6,
      opening_rank: 350,
      closing_rank: 996,
    },
    {
      exam_type: 'JEE Main',
      institute_name: 'NIT Trichy',
      institute_type: 'NIT',
      state: 'Tamil Nadu',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      year: 2023,
      round_no: 6,
      opening_rank: 400,
      closing_rank: 1150,
    },
    {
      exam_type: 'JEE Main',
      institute_name: 'NIT Trichy',
      institute_type: 'NIT',
      state: 'Tamil Nadu',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      year: 2024,
      round_no: 5,
      opening_rank: 420,
      closing_rank: 1180,
    },
    {
      exam_type: 'JEE Main',
      institute_name: 'NIT Trichy',
      institute_type: 'NIT',
      state: 'Tamil Nadu',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      year: 2025,
      round_no: 6,
      opening_rank: 430,
      closing_rank: 1200,
    },
  ];

  const stats = computeProgramStatsFromRows(sampleRows);
  assert.equal(stats.length, 1);
  const s = stats[0];
  assert.equal(s.years_observed, 5);
  assert.equal(s.latest_year, 2025);
  assert.equal(s.min_closing_rank, 714);
  assert.equal(s.max_closing_rank, 1200);
  assert.ok(s.yoy_slope > 0, 'expected positive upward trend slope');
  assert.ok(s.projected_closing_rank >= 1000 && s.projected_closing_rank <= 1400);
  assert.equal(s.history_json.length, 5);
});

test('calculateCalibratedProbability decreases monotonically as user rank worsens', () => {
  const stats = {
    projected_closing_rank: 15000,
    stddev_closing_rank: 1200,
    years_observed: 5,
    volatility_pct: 8.0,
    confidence_tier: 'High',
  };

  const safe = calculateCalibratedProbability(11500, stats);
  const strong = calculateCalibratedProbability(14000, stats);
  const moderate = calculateCalibratedProbability(15000, stats);
  const ambitious = calculateCalibratedProbability(17500, stats);

  assert.equal(safe.label, 'Safe');
  assert.ok(safe.probabilityPct >= 80);
  assert.ok(safe.probabilityPct > strong.probabilityPct);
  assert.ok(strong.probabilityPct > moderate.probabilityPct);
  assert.ok(moderate.probabilityPct > ambitious.probabilityPct);
  assert.equal(moderate.probabilityPct, 50);
  assert.equal(ambitious.label, 'Ambitious');
  assert.ok(ambitious.probabilityPct < 35);
});

test('runHistoricalBacktest validates 2021-2024 -> 2025 out-of-sample calibration on official archive', () => {
  const archivePath = path.resolve(process.cwd(), 'data/josaa_cutoffs_2021_2025.json');
  assert.ok(fs.existsSync(archivePath), 'official 5-year JoSAA archive JSON must exist');

  const parsed = JSON.parse(fs.readFileSync(archivePath, 'utf8'));
  const rows = unpackJosaaArchive(parsed);
  const report = runHistoricalBacktest(rows, { trainMaxYear: 2024, testYear: 2025 });

  assert.ok(report.programs_evaluated > 9000, `expected >9000 programs, got ${report.programs_evaluated}`);
  assert.ok(report.accuracy_pct >= 72, `expected accuracy >= 72%, got ${report.accuracy_pct}%`);
  assert.ok(report.brier_score < 0.2, `expected brier_score < 0.20, got ${report.brier_score}`);
  assert.ok(report.ece_pct < 6, `expected ECE < 6%, got ${report.ece_pct}%`);

  const safeBand = report.calibration_bands.find((b) => b.band === 'Safe');
  assert.ok(safeBand && safeBand.empiricalActualPct >= 85, `expected Safe empirical hit rate >= 85%, got ${safeBand?.empiricalActualPct}%`);
});

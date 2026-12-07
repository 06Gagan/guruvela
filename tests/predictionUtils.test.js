import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateJosaaProbability,
  calculateCsabProbability,
  filterAndScoreJosaaCutoffs,
  filterAndScoreCsabCutoffs,
  buildPredictionCsv,
  computePredictorStats,
} from '../src/lib/predictionUtils.js';

test('calculateJosaaProbability returns calibrated probability bands', () => {
  assert.equal(calculateJosaaProbability(12000, 15000).label, 'High');
  assert.equal(calculateJosaaProbability(14800, 15000).label, 'Medium');
  assert.equal(calculateJosaaProbability(16500, 15000).label, 'Low');

  const multiYear = calculateJosaaProbability(11500, 15000, {
    projected_closing_rank: 15000,
    stddev_closing_rank: 1100,
    years_observed: 5,
    volatility_pct: 7.3,
    confidence_tier: 'High',
  });
  assert.equal(multiYear.label, 'Safe');
  assert.ok(multiYear.probabilityPct >= 80);
});

test('calculateCsabProbability classifies Very High, High, Medium, and Low with numeric percentage', () => {
  const vh = calculateCsabProbability(18000, 25000);
  const hi = calculateCsabProbability(23000, 25000);
  const md = calculateCsabProbability(25500, 25000);
  const lo = calculateCsabProbability(28000, 25000);

  assert.equal(vh.label, 'Very High');
  assert.ok(vh.probability >= 85);
  assert.equal(hi.label, 'High');
  assert.ok(hi.probability >= 65);
  assert.equal(md.label, 'Medium');
  assert.equal(lo.label, 'Low');
  assert.ok(lo.probability <= 34);
});

test('filterAndScoreJosaaCutoffs filters JEE Main OPEN OS rank 15000 and sorts by closing rank', () => {
  const sampleRows = [
    {
      id: 1,
      exam_type: 'JEE Main',
      institute_name: 'National Institute of Technology, Warangal',
      branch_name: 'Mechanical Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      opening_rank: 11200,
      closing_rank: 16200,
    },
    {
      id: 2,
      exam_type: 'JEE Main',
      institute_name: 'National Institute of Technology, Calicut',
      branch_name: 'Electrical and Electronics Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      opening_rank: 10400,
      closing_rank: 14500,
    },
    {
      id: 3,
      exam_type: 'JEE Main',
      institute_name: 'National Institute of Technology, Trichy',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      is_preparatory: false,
      opening_rank: 450,
      closing_rank: 1150,
    },
  ];

  const results = filterAndScoreJosaaCutoffs(sampleRows, {
    rank: 15000,
    examType: 'JEE Main',
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
    isPreparatoryRank: false,
  });

  assert.equal(results.length, 2);
  assert.ok(results[0].closing_rank <= results[1].closing_rank);
  assert.ok(results.every((r) => typeof r.probabilityPct === 'number'));
});

test('filterAndScoreJosaaCutoffs throws on invalid rank', () => {
  assert.throws(() => filterAndScoreJosaaCutoffs([], { rank: -5 }), /valid positive/i);
  assert.throws(() => filterAndScoreJosaaCutoffs([], { rank: '' }), /valid positive/i);
});

test('filterAndScoreCsabCutoffs returns valid scored results with numeric probability', () => {
  const sampleCsabRows = [
    {
      id: 101,
      institute_name: 'National Institute of Technology, Durgapur',
      branch_name: 'Chemical Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      opening_rank: 24500,
      closing_rank: 34200,
    },
    {
      id: 102,
      institute_name: 'IIIT Una',
      branch_name: 'Computer Science and Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      opening_rank: 21000,
      closing_rank: 28900,
    },
  ];

  const results = filterAndScoreCsabCutoffs(sampleCsabRows, {
    rank: 25000,
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
  });
  assert.equal(results.length, 2);
  assert.ok(results.every((r) => typeof r.probability === 'number'));
});

test('buildPredictionCsv escapes quotes and includes calibrated headers', () => {
  const csv = buildPredictionCsv([
    {
      institute_name: 'NIT "Trichy"',
      branch_name: 'Production Engineering',
      quota: 'OS',
      seat_type: 'OPEN',
      gender: 'Gender-Neutral',
      opening_rank: 12000,
      closing_rank: 16234,
      projectedClosing: 16500,
      probabilityPct: 82,
      probabilityLabel: 'Safe',
      confidenceTier: 'High',
    },
  ]);
  assert.match(csv, /^Institute Name,Academic Program,Quota,Category,Gender,Opening Rank,Closing Rank,5-Yr Projected Cutoff,Probability \(%\),Probability Band,Confidence/);
  assert.match(csv, /"NIT ""Trichy""",/);
});

test('computePredictorStats calculates total, high probability, and premier institutes', () => {
  const stats = computePredictorStats([
    { institute_name: 'National Institute of Technology, Warangal', probabilityTone: 'high' },
    { institute_name: 'National Institute of Technology, Warangal', probabilityTone: 'high' },
    { institute_name: 'IIIT Allahabad', probabilityTone: 'low' },
  ]);
  assert.deepEqual(stats, {
    totalOptions: 3,
    highProbability: 2,
    premierInstitutes: 1,
  });
});

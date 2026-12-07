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
import {
  generateFallbackJosaaCutoffs,
  generateFallbackCsabCutoffs,
} from '../src/data/counselingData.js';

test('calculateJosaaProbability returns correct probability bands', () => {
  assert.equal(calculateJosaaProbability(16500, 15000).label, 'High');
  assert.equal(calculateJosaaProbability(15050, 15000).label, 'Medium');
  assert.equal(calculateJosaaProbability(14600, 15000).label, 'Low');
});

test('calculateCsabProbability classifies Very High, High, Medium, and Low', () => {
  assert.equal(calculateCsabProbability(32000, 25000).label, 'Very High');
  assert.equal(calculateCsabProbability(27500, 25000).label, 'High');
  assert.equal(calculateCsabProbability(25500, 25000).label, 'Medium');
  assert.equal(calculateCsabProbability(24000, 25000).label, 'Low');
});

test('filterAndScoreJosaaCutoffs filters JEE Main OPEN OS rank 15000 and sorts by closing rank', () => {
  const rows = generateFallbackJosaaCutoffs({
    examType: 'JEE Main',
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
  });
  const results = filterAndScoreJosaaCutoffs(rows, {
    rank: 15000,
    examType: 'JEE Main',
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
    isPreparatoryRank: false,
  });

  assert.ok(results.length > 5, 'Should return multiple institute options');
  for (let i = 1; i < results.length; i++) {
    assert.ok(results[i].closing_rank >= results[i - 1].closing_rank);
  }
});

test('filterAndScoreJosaaCutoffs throws on invalid rank', () => {
  assert.throws(() => filterAndScoreJosaaCutoffs([], { rank: -5 }), /valid positive rank/i);
  assert.throws(() => filterAndScoreJosaaCutoffs([], { rank: '' }), /valid positive rank/i);
});

test('filterAndScoreCsabCutoffs returns valid scored results', () => {
  const rows = generateFallbackCsabCutoffs({
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
  });
  const results = filterAndScoreCsabCutoffs(rows, {
    rank: 25000,
    category: 'OPEN',
    quota: 'OS',
    gender: 'Gender-Neutral',
  });
  assert.ok(results.length > 5);
  assert.ok(results.every((r) => typeof r.probability === 'number'));
});

test('buildPredictionCsv escapes quotes and includes headers', () => {
  const csv = buildPredictionCsv([
    {
      institute_name: 'NIT "Trichy"',
      branch_name: 'Production Engineering',
      quota: 'OS',
      closing_rank: 16234,
      probabilityLabel: 'High',
    },
  ]);
  assert.match(csv, /^Institute Name,Academic Program,Quota,Closing Rank,Probability/);
  assert.match(csv, /"NIT ""Trichy""",/);
});

test('computePredictorStats calculates total, high probability, and premier institutes', () => {
  const stats = computePredictorStats([
    { institute_name: 'National Institute of Technology, Warangal', probability: 95 },
    { institute_name: 'National Institute of Technology, Warangal', probability: 82 },
    { institute_name: 'IIIT Allahabad', probability: 30 },
  ]);
  assert.deepEqual(stats, {
    totalOptions: 3,
    highProbability: 2,
    premierInstitutes: 1,
  });
});

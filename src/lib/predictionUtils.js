// src/lib/predictionUtils.js
// Pure, testable ranking, probability scoring, filtering, and CSV export helpers.
import { calculateCalibratedProbability } from './probabilityEngine.js';

export function calculateJosaaProbability(userRank, closingRank, stats = null) {
  const rank = Number(userRank);
  const closing = Number(closingRank);
  if (!Number.isFinite(rank) || !Number.isFinite(closing) || rank <= 0 || closing <= 0) {
    return { label: 'Low', tone: 'low', probabilityPct: 5 };
  }

  if (stats && (stats.projected_closing_rank || stats.weighted_closing_rank)) {
    const calibrated = calculateCalibratedProbability(rank, stats, closing);
    return {
      label: calibrated.label,
      tone: calibrated.tone,
      probabilityPct: calibrated.probabilityPct,
      confidenceTier: calibrated.confidenceTier,
      projectedClosing: calibrated.projectedClosing,
      volatilityPct: calibrated.volatilityPct,
      yearsObserved: calibrated.yearsObserved,
    };
  }

  // Fallback for single-year records without multi-year stats
  const calibrated = calculateCalibratedProbability(
    rank,
    { projected_closing_rank: closing, years_observed: 1, stddev_closing_rank: 0 },
    closing
  );
  if (rank <= closing * 0.85) {
    return { label: 'High', tone: 'high', probabilityPct: calibrated.probabilityPct };
  }
  if (rank <= closing) {
    return { label: 'Medium', tone: 'medium', probabilityPct: calibrated.probabilityPct };
  }
  return { label: 'Low', tone: 'low', probabilityPct: calibrated.probabilityPct };
}

export function calculateCsabProbability(userRank, closingRank) {
  const rank = Number(userRank);
  const closing = Number(closingRank);
  if (!Number.isFinite(rank) || !Number.isFinite(closing) || rank <= 0 || closing <= 0) {
    return { label: 'Low', tone: 'low', probability: 5 };
  }
  const calibrated = calculateCalibratedProbability(
    rank,
    { projected_closing_rank: closing, years_observed: 1, stddev_closing_rank: 0 },
    closing
  );
  if (rank <= closing * 0.78) {
    return { label: 'Very High', tone: 'high', probability: Math.max(85, calibrated.probabilityPct) };
  }
  if (rank <= closing * 0.96) {
    return { label: 'High', tone: 'high', probability: Math.max(65, calibrated.probabilityPct) };
  }
  if (rank <= closing * 1.05) {
    return { label: 'Medium', tone: 'medium', probability: calibrated.probabilityPct };
  }
  return { label: 'Low', tone: 'low', probability: Math.min(34, calibrated.probabilityPct) };
}

export function filterAndScoreJosaaCutoffs(rows, params) {
  const userRank = parseInt(String(params?.rank ?? ''), 10);
  if (Number.isNaN(userRank) || userRank <= 0) {
    throw new Error('Please enter a valid positive JEE rank.');
  }

  const examType = params?.examType || 'JEE Main';
  const category = params?.category || 'OPEN';
  const quota = params?.quota || (examType === 'JEE Advanced' ? 'AI' : 'OS');
  const gender = params?.gender || 'Gender-Neutral';
  const isPreparatoryRank = Boolean(params?.isPreparatoryRank);

  return (rows || [])
    .filter((row) => {
      if (row.exam_type && row.exam_type !== examType) return false;
      if (row.seat_type && row.seat_type !== category) return false;
      if (Boolean(row.is_preparatory) !== isPreparatoryRank) return false;
      if (quota && row.quota && row.quota !== quota) return false;
      if (gender && row.gender && row.gender !== gender) return false;
      const effectiveClosing = Math.max(
        Number(row.closing_rank || 0),
        Number(row.projectedClosing || row.projected_closing_rank || 0)
      );
      return effectiveClosing >= Math.max(1, Math.round(userRank * 0.72));
    })
    .map((row) => {
      // Preserve server-computed calibrated 5-year probability if already present
      if (typeof row.probabilityPct === 'number' && row.probabilityLabel && row.probabilityTone) {
        return row;
      }
      const prob = calculateJosaaProbability(userRank, row.closing_rank, row);
      return {
        ...row,
        probabilityPct: prob.probabilityPct,
        probabilityLabel: prob.label,
        probabilityTone: prob.tone,
        confidenceTier: row.confidenceTier || prob.confidenceTier || 'Low',
        projectedClosing: row.projectedClosing || prob.projectedClosing || Number(row.closing_rank),
        volatilityPct: row.volatilityPct ?? prob.volatilityPct ?? 0,
        yearsObserved: row.yearsObserved || prob.yearsObserved || 1,
      };
    })
    .sort((a, b) => Number(a.closing_rank) - Number(b.closing_rank));
}

export function filterAndScoreCsabCutoffs(rows, params) {
  const userRank = parseInt(String(params?.rank ?? ''), 10);
  if (Number.isNaN(userRank) || userRank <= 0) {
    throw new Error('Please enter a valid positive JEE Main CRL rank.');
  }

  const category = params?.category || 'OPEN';
  const quota = params?.quota || 'OS';
  const gender = params?.gender || 'Gender-Neutral';

  return (rows || [])
    .filter((row) => {
      if (row.seat_type && row.seat_type !== category) return false;
      if (quota && row.quota && row.quota !== quota) return false;
      if (gender && row.gender && row.gender !== gender) return false;
      return Number(row.closing_rank) >= Math.max(1, userRank - 1000);
    })
    .map((row) => {
      const prob = calculateCsabProbability(userRank, row.closing_rank);
      return {
        ...row,
        probability: prob.probability,
        probabilityPct: prob.probability,
        probabilityLabel: prob.label,
        probabilityTone: prob.tone,
      };
    })
    .sort((a, b) => Number(a.closing_rank) - Number(b.closing_rank));
}

export function computePredictorStats(results) {
  const list = results || [];
  const totalOptions = list.length;
  const highProbability = list.filter((r) => r.probabilityTone === 'high').length;
  const uniquePremier = new Set(
    list
      .filter((r) =>
        /\b(National Institute of Technology|Indian Institute of Technology|NIT|IIT)\b/i.test(
          r.institute_name || ''
        )
      )
      .map((r) => r.institute_name)
  ).size;

  return {
    totalOptions,
    highProbability,
    premierInstitutes: uniquePremier,
  };
}

export function buildPredictionCsv(rows, isCsab = false) {
  const headers = isCsab
    ? ['Institute Name', 'Academic Program', 'Quota', 'Category', 'Gender', 'Opening Rank', 'Closing Rank', 'Probability']
    : [
        'Institute Name',
        'Academic Program',
        'Quota',
        'Category',
        'Gender',
        'Opening Rank',
        'Closing Rank',
        '5-Yr Projected Cutoff',
        'Probability (%)',
        'Probability Band',
        'Confidence',
      ];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const lines = [
    headers.join(','),
    ...(rows || []).map((r) =>
      (isCsab
        ? [
            r.institute_name,
            r.branch_name,
            r.quota,
            r.seat_type,
            r.gender,
            r.opening_rank,
            r.closing_rank,
            r.probabilityLabel,
          ]
        : [
            r.institute_name,
            r.branch_name,
            r.quota,
            r.seat_type,
            r.gender,
            r.opening_rank,
            r.closing_rank,
            r.projectedClosing || r.closing_rank,
            r.probabilityPct ?? '',
            r.probabilityLabel,
            r.confidenceTier || '',
          ]
      )
        .map(escape)
        .join(',')
    ),
  ];

  return lines.join('\n');
}

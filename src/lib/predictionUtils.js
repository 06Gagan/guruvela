// src/lib/predictionUtils.js
// Pure prediction probability, filtering, CSV export, and chat routing helpers.

export function calculateJosaaProbability(closingRank, userRank) {
  const diff = Number(closingRank) - Number(userRank);
  if (diff >= 500) return { score: 95, label: 'High', tone: 'high' };
  if (diff >= 100) return { score: 82, label: 'High', tone: 'high' };
  if (diff >= -100) return { score: 65, label: 'Medium', tone: 'medium' };
  return { score: 28, label: 'Low', tone: 'low' };
}

export function calculateCsabProbability(closingRank, userRank) {
  const diff = Number(closingRank) - Number(userRank);
  if (diff >= 6000) return { score: 98, label: 'Very High', tone: 'very-high' };
  if (diff >= 2000) return { score: 92, label: 'High', tone: 'high' };
  if (diff >= 0) return { score: 65, label: 'Medium', tone: 'medium' };
  return { score: 15, label: 'Low', tone: 'low' };
}

export function filterAndScoreJosaaCutoffs(rows, params) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive rank.');
  }

  const minClosingRank = Math.max(1, userRankInt - 500);

  return (rows || [])
    .filter((item) => {
      if (/architecture/i.test(item.branch_name || '')) return false;
      if (params.examType && item.exam_type && item.exam_type !== params.examType) return false;
      if (params.category && item.seat_type && item.seat_type !== params.category) return false;
      if (params.gender && item.gender && item.gender !== params.gender) return false;
      if (typeof params.isPreparatoryRank === 'boolean' && typeof item.is_preparatory === 'boolean') {
        if (item.is_preparatory !== params.isPreparatoryRank) return false;
      }
      if (params.quota && item.quota && item.quota !== params.quota) return false;
      if (params.state && params.quota === 'HS' && item.state && item.state !== params.state) return false;
      if (params.state && params.quota === 'OS' && item.state && item.state === params.state) return false;
      return Number(item.closing_rank) >= minClosingRank;
    })
    .map((item) => {
      const prob = calculateJosaaProbability(item.closing_rank, userRankInt);
      return {
        ...item,
        probability: prob.score,
        probabilityLabel: prob.label,
        probabilityTone: prob.tone,
      };
    })
    .sort((a, b) => a.closing_rank - b.closing_rank);
}

export function filterAndScoreCsabCutoffs(rows, params) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive JEE Main CRL rank.');
  }

  const minClosingRank = Math.max(1, userRankInt - 1500);

  return (rows || [])
    .filter((item) => {
      if (params.category && item.seat_type && item.seat_type !== params.category) return false;
      if (params.gender && item.gender && item.gender !== params.gender) return false;
      if (params.quota && item.quota && item.quota !== params.quota) return false;
      if (params.state && params.quota === 'HS' && item.state && item.state !== params.state) return false;
      if (params.state && params.quota === 'OS' && item.state && item.state === params.state) return false;
      return Number(item.closing_rank) >= minClosingRank;
    })
    .map((item) => {
      const prob = calculateCsabProbability(item.closing_rank, userRankInt);
      return {
        ...item,
        probability: prob.score,
        probabilityLabel: prob.label,
        probabilityTone: prob.tone,
      };
    })
    .sort((a, b) => a.closing_rank - b.closing_rank);
}

export function buildPredictionCsv(rows, includeOpening = false) {
  const header = includeOpening
    ? 'Institute Name,Academic Program,Quota,Opening Rank,Closing Rank,Probability'
    : 'Institute Name,Academic Program,Quota,Closing Rank,Probability';

  const lines = (rows || []).map((row) => {
    const institute = `"${String(row.institute_name || '').replace(/"/g, '""')}"`;
    const branch = `"${String(row.branch_name || '').replace(/"/g, '""')}"`;
    const quota = `"${String(row.quota || '')}"`;
    const prob = `"${String(row.probabilityLabel || row.probability || '')}"`;
    if (includeOpening) {
      return `${institute},${branch},${quota},${row.opening_rank ?? ''},${row.closing_rank ?? ''},${prob}`;
    }
    return `${institute},${branch},${quota},${row.closing_rank ?? ''},${prob}`;
  });

  return [header, ...lines].join('\n');
}

export function computePredictorStats(rows) {
  const list = rows || [];
  const totalOptions = list.length;
  const highProbability = list.filter((r) => (r.probability ?? 0) >= 80).length;
  const premierInstitutes = new Set(
    list
      .filter((r) =>
        /\b(Indian Institute of Technology|National Institute of Technology|NIT|IIT)\b/i.test(
          r.institute_name || ''
        )
      )
      .map((r) => r.institute_name)
  ).size;

  return { totalOptions, highProbability, premierInstitutes };
}

// src/lib/probabilityEngine.js
// Statistically calibrated 5-year JoSAA cutoff volatility & admission probability engine
// with out-of-sample walk-forward backtesting (2021-2024 -> 2025).

const RECENCY_WEIGHTS = {
  2025: 0.35,
  2024: 0.25,
  2023: 0.18,
  2022: 0.12,
  2021: 0.10,
};

function getYearWeight(year) {
  if (RECENCY_WEIGHTS[year]) return RECENCY_WEIGHTS[year];
  return Math.max(0.05, 0.35 * Math.pow(0.75, Math.max(0, 2025 - Number(year))));
}

export function buildProgramKey(row) {
  return [
    row.exam_type || 'JEE Main',
    (row.institute_name || '').trim().toLowerCase(),
    (row.branch_name || '').trim().toLowerCase(),
    row.quota || 'OS',
    row.seat_type || 'OPEN',
    row.gender || 'Gender-Neutral',
    row.is_preparatory ? '1' : '0',
  ].join('||');
}

/**
 * Computes linear regression slope (closing rank change per year).
 */
export function computeLinearSlope(points) {
  if (!points || points.length < 2) return 0;
  const n = points.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (const pt of points) {
    sumX += pt.year;
    sumY += pt.closing_rank;
    sumXY += pt.year * pt.closing_rank;
    sumXX += pt.year * pt.year;
  }
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return 0;
  return (n * sumXY - sumX * sumY) / denom;
}

/**
 * Aggregates raw multi-year JoSAA rows into per-program 5-year statistical summaries
 * suitable for storing in Supabase `program_cutoff_stats`.
 */
export function computeProgramStatsFromRows(rows) {
  const groups = new Map();

  for (const r of rows) {
    const key = buildProgramKey(r);
    let bucket = groups.get(key);
    if (!bucket) {
      bucket = {
        exam_type: r.exam_type,
        institute_name: r.institute_name,
        institute_type: r.institute_type || (r.exam_type === 'JEE Advanced' ? 'IIT' : 'NIT'),
        state: r.state || '',
        branch_name: r.branch_name,
        quota: r.quota,
        seat_type: r.seat_type,
        gender: r.gender,
        is_preparatory: Boolean(r.is_preparatory),
        byYear: new Map(),
      };
      groups.set(key, bucket);
    }
    const yr = Number(r.year);
    const existing = bucket.byYear.get(yr);
    // Keep highest round if multiple rounds exist for same year
    if (!existing || Number(r.round_no) >= Number(existing.round_no)) {
      bucket.byYear.set(yr, {
        year: yr,
        round_no: Number(r.round_no),
        opening_rank: Number(r.opening_rank),
        closing_rank: Number(r.closing_rank),
      });
    }
  }

  const statsList = [];
  for (const bucket of groups.values()) {
    const history = [...bucket.byYear.values()].sort((a, b) => a.year - b.year);
    if (history.length === 0) continue;

    const closingRanks = history.map((h) => h.closing_rank);
    const latest = history[history.length - 1];
    const minClosing = Math.min(...closingRanks);
    const maxClosing = Math.max(...closingRanks);
    const meanClosing = closingRanks.reduce((a, b) => a + b, 0) / closingRanks.length;

    let variance = 0;
    if (closingRanks.length > 1) {
      variance =
        closingRanks.reduce((sum, val) => sum + Math.pow(val - meanClosing, 2), 0) /
        (closingRanks.length - 1);
    }
    const stddevClosing = Math.sqrt(variance);

    // Recency-weighted closing rank
    let weightSum = 0;
    let weightedAcc = 0;
    for (const h of history) {
      const w = getYearWeight(h.year);
      weightSum += w;
      weightedAcc += w * h.closing_rank;
    }
    const weightedClosing = weightSum > 0 ? weightedAcc / weightSum : latest.closing_rank;

    // Conservative damped trend projection (+0.35 * slope, capped at ±18% of weighted mean)
    const slope = computeLinearSlope(history);
    const maxShift = weightedClosing * 0.18;
    const dampedShift = Math.max(-maxShift, Math.min(maxShift, slope * 0.35));
    const projectedClosing = Math.max(1, Math.round(weightedClosing + dampedShift));

    const volatilityPct =
      meanClosing > 0 ? Number(((stddevClosing / meanClosing) * 100).toFixed(2)) : 0;

    let confidenceTier = 'Low';
    if (history.length >= 4 && volatilityPct <= 18) {
      confidenceTier = 'High';
    } else if (history.length >= 2 && volatilityPct <= 32) {
      confidenceTier = 'Moderate';
    }

    statsList.push({
      exam_type: bucket.exam_type,
      institute_name: bucket.institute_name,
      institute_type: bucket.institute_type,
      state: bucket.state,
      branch_name: bucket.branch_name,
      quota: bucket.quota,
      seat_type: bucket.seat_type,
      gender: bucket.gender,
      is_preparatory: bucket.is_preparatory,
      years_observed: history.length,
      latest_year: latest.year,
      latest_round: latest.round_no,
      latest_opening_rank: latest.opening_rank,
      latest_closing_rank: latest.closing_rank,
      min_closing_rank: minClosing,
      max_closing_rank: maxClosing,
      mean_closing_rank: Number(meanClosing.toFixed(2)),
      stddev_closing_rank: Number(stddevClosing.toFixed(2)),
      weighted_closing_rank: Number(weightedClosing.toFixed(2)),
      yoy_slope: Number(slope.toFixed(2)),
      projected_closing_rank: projectedClosing,
      volatility_pct: volatilityPct,
      confidence_tier: confidenceTier,
      history_json: history,
    });
  }

  return statsList;
}

/**
 * Computes calibrated admission probability using the program's 5-year empirical
 * cutoff distribution (projected closing rank + historical standard deviation).
 */
export function calculateCalibratedProbability(userRank, stats, referenceClosingRank = null) {
  const rank = Number(userRank);
  const projected = Number(
    stats?.projected_closing_rank ||
      stats?.weighted_closing_rank ||
      referenceClosingRank ||
      stats?.latest_closing_rank ||
      0
  );

  if (!Number.isFinite(rank) || rank <= 0 || !Number.isFinite(projected) || projected <= 0) {
    return {
      probabilityPct: 5,
      label: 'Ambitious',
      tone: 'low',
      confidenceTier: 'Low',
      zScore: -3,
      sigma: 0,
      projectedClosing: 0,
      volatilityPct: 0,
      yearsObserved: 0,
    };
  }

  const yearsObserved = Number(stats?.years_observed || 1);
  const empStd = Number(stats?.stddev_closing_rank || 0);
  const volatilityPct = Number(stats?.volatility_pct || 0);
  const confidenceTier = stats?.confidence_tier || (yearsObserved >= 4 ? 'High' : yearsObserved >= 2 ? 'Moderate' : 'Low');

  // Minimum uncertainty floor prevents overconfidence on tight or 1-year cutoffs
  const floorRatio = yearsObserved <= 1 ? 0.14 : yearsObserved === 2 ? 0.10 : 0.075;
  const sigma = Math.max(empStd, projected * floorRatio, 25);

  const zScore = (projected - rank) / sigma;
  // Standard logistic approximation to Normal CDF: Phi(z) ≈ 1 / (1 + exp(-1.702 * z))
  const rawProb = 1 / (1 + Math.exp(-1.702 * zScore));
  const probabilityPct = Math.max(5, Math.min(99, Math.round(rawProb * 100)));

  let label = 'Ambitious';
  let tone = 'low';
  if (probabilityPct >= 80) {
    label = 'Safe';
    tone = 'high';
  } else if (probabilityPct >= 60) {
    label = 'Strong';
    tone = 'high';
  } else if (probabilityPct >= 35) {
    label = 'Moderate';
    tone = 'medium';
  }

  return {
    probabilityPct,
    label,
    tone,
    confidenceTier,
    zScore: Number(zScore.toFixed(2)),
    sigma: Math.round(sigma),
    projectedClosing: Math.round(projected),
    volatilityPct,
    yearsObserved,
  };
}

/**
 * Out-of-sample walk-forward validation:
 * Trains ONLY on years <= trainMaxYear (e.g., 2021-2024) and evaluates predicted
 * admission probabilities against actual official closing ranks in testYear (e.g., 2025).
 */
export function runHistoricalBacktest(
  allRows,
  { trainMaxYear = 2024, testYear = 2025 } = {}
) {
  const trainRows = allRows.filter((r) => Number(r.year) <= trainMaxYear);
  const testRows = allRows.filter((r) => Number(r.year) === testYear);

  const trainedStats = computeProgramStatsFromRows(trainRows);
  const statsByKey = new Map(trainedStats.map((s) => [buildProgramKey(s), s]));

  // Probe candidate ranks around each program's predicted cutoff to test all probability bands
  const PROBE_MULTIPLIERS = [0.75, 0.90, 1.00, 1.10, 1.25];

  const bandTotals = {
    Safe: { label: 'Safe (80–99%)', minPct: 80, maxPct: 99, count: 0, admitted: 0, predictedSum: 0 },
    Strong: { label: 'Strong (60–79%)', minPct: 60, maxPct: 79, count: 0, admitted: 0, predictedSum: 0 },
    Moderate: { label: 'Moderate (35–59%)', minPct: 35, maxPct: 59, count: 0, admitted: 0, predictedSum: 0 },
    Ambitious: { label: 'Ambitious (5–34%)', minPct: 5, maxPct: 34, count: 0, admitted: 0, predictedSum: 0 },
  };

  let programsEvaluated = 0;
  let predictionsEvaluated = 0;
  let correctBinary = 0;
  let brierSum = 0;

  for (const actual of testRows) {
    const key = buildProgramKey(actual);
    const stat = statsByKey.get(key);
    if (!stat) continue;

    programsEvaluated += 1;
    const actualClosing = Number(actual.closing_rank);

    for (const mult of PROBE_MULTIPLIERS) {
      const testRank = Math.max(1, Math.round(stat.projected_closing_rank * mult));
      const pred = calculateCalibratedProbability(testRank, stat);
      const prob = pred.probabilityPct / 100;
      const actualAdmitted = testRank <= actualClosing ? 1 : 0;

      predictionsEvaluated += 1;
      if ((prob >= 0.5 ? 1 : 0) === actualAdmitted) {
        correctBinary += 1;
      }
      brierSum += Math.pow(prob - actualAdmitted, 2);

      const band = bandTotals[pred.label];
      if (band) {
        band.count += 1;
        band.admitted += actualAdmitted;
        band.predictedSum += prob;
      }
    }
  }

  const calibrationBands = Object.entries(bandTotals).map(([bandKey, b]) => {
    const predictedAvgPct = b.count > 0 ? Number(((b.predictedSum / b.count) * 100).toFixed(1)) : 0;
    const empiricalActualPct = b.count > 0 ? Number(((b.admitted / b.count) * 100).toFixed(1)) : 0;
    return {
      band: bandKey,
      label: b.label,
      sampleCount: b.count,
      predictedAvgPct,
      empiricalActualPct,
      calibrationGapPct: Number(Math.abs(predictedAvgPct - empiricalActualPct).toFixed(1)),
    };
  });

  // Expected Calibration Error (weighted average absolute gap across bands)
  const ecePct =
    predictionsEvaluated > 0
      ? Number(
          calibrationBands
            .reduce((acc, b) => acc + (b.sampleCount / predictionsEvaluated) * b.calibrationGapPct, 0)
            .toFixed(2)
        )
      : 0;

  return {
    model_version: 'v2.0-empirical-5yr-logistic',
    train_years: `2021-${trainMaxYear}`,
    test_year: testYear,
    programs_evaluated: programsEvaluated,
    predictions_evaluated: predictionsEvaluated,
    accuracy_pct:
      predictionsEvaluated > 0 ? Number(((correctBinary / predictionsEvaluated) * 100).toFixed(2)) : 0,
    brier_score:
      predictionsEvaluated > 0 ? Number((brierSum / predictionsEvaluated).toFixed(4)) : 0,
    ece_pct: ecePct,
    calibration_bands: calibrationBands,
  };
}

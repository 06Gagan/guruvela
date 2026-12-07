// src/pages/RankPredictorPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Download,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Search,
  AlertCircle,
  TrendingUp,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react';
import {
  getJosaaPredictions,
  getJosaaArchiveSummary,
  getJosaaFiveYearTrend,
  getProbabilityValidation,
} from '../lib/dataService';
import { buildPredictionCsv, computePredictorStats } from '../lib/predictionUtils';
import { INDIAN_STATES } from '../data/counselingData';
import {
  JOSAA_ARCHIVE_YEARS,
  JOSAA_FINAL_ROUND_BY_YEAR,
  JOSAA_PREDICTION_YEAR,
} from '../config/constants';

const SEAT_TYPE_OPTIONS = [
  'OPEN',
  'OPEN (PwD)',
  'EWS',
  'EWS (PwD)',
  'OBC-NCL',
  'OBC-NCL (PwD)',
  'SC',
  'SC (PwD)',
  'ST',
  'ST (PwD)',
];

const QUOTA_OPTIONS = {
  'JEE Main': ['OS', 'HS', 'GO', 'JK', 'LA'],
  'JEE Advanced': ['AI'],
};

const GENDER_OPTIONS = [
  'Gender-Neutral',
  'Female-only (including Supernumerary)',
];

export default function RankPredictorPage() {
  const [searchParams] = useSearchParams();
  const initialYearParam = Number(searchParams.get('year'));
  const validInitialYear = JOSAA_FINAL_ROUND_BY_YEAR[initialYearParam]
    ? initialYearParam
    : JOSAA_PREDICTION_YEAR;

  const [selectedYear, setSelectedYear] = useState(validInitialYear);
  const [rank, setRank] = useState(searchParams.get('rank') || '');
  const [examType, setExamType] = useState(
    searchParams.get('examType') === 'JEE Advanced' ? 'JEE Advanced' : 'JEE Main'
  );
  const [category, setCategory] = useState(
    SEAT_TYPE_OPTIONS.includes(searchParams.get('cat')) ? searchParams.get('cat') : 'OPEN'
  );
  const [quota, setQuota] = useState(
    searchParams.get('quota') ||
      (searchParams.get('examType') === 'JEE Advanced' ? 'AI' : 'OS')
  );
  const [gender, setGender] = useState('Gender-Neutral');
  const [state, setState] = useState(searchParams.get('state') || '');
  const [isPreparatoryRank, setIsPreparatoryRank] = useState(false);

  const [archiveSummary, setArchiveSummary] = useState(null);
  const [validationMetrics, setValidationMetrics] = useState(null);
  const [showValidation, setShowValidation] = useState(false);
  const [results, setResults] = useState([]);
  const [dataSource, setDataSource] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [visibleCount, setVisibleCount] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const [expandedRowKey, setExpandedRowKey] = useState(null);
  const [trendCache, setTrendCache] = useState({});
  const [trendLoadingKey, setTrendLoadingKey] = useState(null);

  const autoRunDoneRef = useRef(false);
  const activeRound = JOSAA_FINAL_ROUND_BY_YEAR[selectedYear] || 6;

  useEffect(() => {
    let cancelled = false;
    Promise.all([getJosaaArchiveSummary(), getProbabilityValidation()]).then(
      ([meta, validation]) => {
        if (cancelled) return;
        if (meta) setArchiveSummary(meta);
        if (validation) setValidationMetrics(validation);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (examType === 'JEE Advanced') {
      setQuota('AI');
    } else if (!QUOTA_OPTIONS['JEE Main'].includes(quota)) {
      setQuota('OS');
    }
  }, [examType, quota]);

  const performSearch = useCallback(
    async (overrideParams = null) => {
      const p = overrideParams || {
        rank,
        examType,
        category,
        quota,
        gender,
        isPreparatoryRank,
        state,
        year: selectedYear,
      };
      const yr = Number(p.year || selectedYear);
      const rd = JOSAA_FINAL_ROUND_BY_YEAR[yr] || 6;

      if (!String(p.rank || '').trim()) {
        setError('Please enter your JEE rank to generate predictions.');
        setResults([]);
        setSearched(true);
        return;
      }

      setIsLoading(true);
      setError(null);
      setSearched(true);
      setExpandedRowKey(null);

      try {
        const { rows, source } = await getJosaaPredictions(p, {
          year: yr,
          round: rd,
        });
        setResults(rows || []);
        setDataSource(source);
        setVisibleCount(15);
      } catch (err) {
        setError(err.message || "We couldn't generate predictions right now. Please try again.");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    },
    [rank, examType, category, quota, gender, isPreparatoryRank, state, selectedYear]
  );

  useEffect(() => {
    const paramRank = searchParams.get('rank');
    if (paramRank && !autoRunDoneRef.current) {
      autoRunDoneRef.current = true;
      const paramExam =
        searchParams.get('examType') === 'JEE Advanced' ? 'JEE Advanced' : 'JEE Main';
      const paramCat = SEAT_TYPE_OPTIONS.includes(searchParams.get('cat'))
        ? searchParams.get('cat')
        : 'OPEN';
      const paramQuota =
        searchParams.get('quota') || (paramExam === 'JEE Advanced' ? 'AI' : 'OS');
      const paramState = searchParams.get('state') || '';
      performSearch({
        rank: paramRank,
        examType: paramExam,
        category: paramCat,
        quota: paramQuota,
        gender: 'Gender-Neutral',
        isPreparatoryRank: false,
        state: paramState,
        year: validInitialYear,
      });
    }
  }, [searchParams, performSearch, validInitialYear]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch();
  };

  const handleToggleTrend = async (row, rowKey) => {
    if (expandedRowKey === rowKey) {
      setExpandedRowKey(null);
      return;
    }
    setExpandedRowKey(rowKey);

    // Hydrate immediately if history_json came from Supabase program_cutoff_stats
    if (!trendCache[rowKey] && Array.isArray(row.history_json) && row.history_json.length > 0) {
      const byYear = new Map(row.history_json.map((h) => [Number(h.year), h]));
      const hydrated = [2021, 2022, 2023, 2024, 2025].map((yr) => {
        const found = byYear.get(yr);
        return found
          ? { ...found, available: true }
          : { year: yr, round_no: null, opening_rank: null, closing_rank: null, available: false };
      });
      setTrendCache((prev) => ({ ...prev, [rowKey]: hydrated }));
      return;
    }

    if (trendCache[rowKey]) return;

    setTrendLoadingKey(rowKey);
    try {
      const trend = await getJosaaFiveYearTrend({
        institute_name: row.institute_name,
        branch_name: row.branch_name,
        quota: row.quota,
        seat_type: row.seat_type,
        gender: row.gender,
        is_preparatory: Boolean(row.is_preparatory),
      });
      setTrendCache((prev) => ({ ...prev, [rowKey]: trend }));
    } finally {
      setTrendLoadingKey(null);
    }
  };

  const handleExport = () => {
    if (filteredResults.length === 0) return;
    const csv = buildPredictionCsv(filteredResults, false);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guruvela_josaa_${selectedYear}_rank_${rank || 'list'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredResults = results.filter((r) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.institute_name || '').toLowerCase().includes(q) ||
      (r.branch_name || '').toLowerCase().includes(q)
    );
  });

  const stats = computePredictorStats(filteredResults);

  const renderCalibratedProbability = (row) => {
    const pct = row.probabilityPct ?? 0;
    const style =
      row.probabilityTone === 'high'
        ? 'text-primary'
        : row.probabilityTone === 'medium'
          ? 'text-amber-700'
          : 'text-slate-500';
    const dot =
      row.probabilityTone === 'high'
        ? 'bg-primary'
        : row.probabilityTone === 'medium'
          ? 'bg-amber-600'
          : 'bg-slate-400';

    return (
      <div className="inline-flex flex-col items-end">
        <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${style}`}>
          <span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden="true" />
          <span className="font-mono tabular-nums">{pct}%</span>
          <span>{row.probabilityLabel}</span>
        </span>
        {row.yearsObserved > 0 && (
          <span className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
            {row.yearsObserved}yr · ±{Math.round(row.volatilityPct || 0)}% vol
          </span>
        )}
      </div>
    );
  };

  const renderFiveYearTrendPanel = (row, rowKey) => {
    const trend = trendCache[rowKey];
    const isTrendLoading = trendLoadingKey === rowKey;
    const userRankNum = parseInt(String(rank), 10) || 0;

    if (isTrendLoading) {
      return (
        <div className="px-6 py-4 bg-slate-50/90 text-xs text-slate-500 flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          Loading official 2021–2025 JoSAA cutoff history...
        </div>
      );
    }

    if (!trend || trend.length === 0) {
      return (
        <div className="px-6 py-4 bg-slate-50/90 text-xs text-slate-500">
          Historical 5-year trend data is unavailable for this specific program combination.
        </div>
      );
    }

    const validClosing = trend
      .filter((t) => t.available && t.closing_rank)
      .map((t) => t.closing_rank);
    const maxRank = Math.max(...validClosing, userRankNum || 1, 1);

    return (
      <div className="px-6 py-5 bg-slate-50/90 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-wider">
              5-Year Official JoSAA Cutoff Trajectory (2021–2025)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {row.institute_name} · {row.branch_name} ({row.quota} · {row.seat_type})
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            {row.projectedClosing > 0 && (
              <span className="text-primary font-semibold">
                Projected Cutoff: {Number(row.projectedClosing).toLocaleString('en-IN')}
              </span>
            )}
            {userRankNum > 0 && (
              <span className="text-slate-700 font-semibold">
                Your Rank: {userRankNum.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {trend.map((pt) => {
            const pct =
              pt.available && pt.closing_rank
                ? Math.max(8, Math.min(100, Math.round((pt.closing_rank / maxRank) * 100)))
                : 0;
            const cleared =
              pt.available && userRankNum > 0 && userRankNum <= pt.closing_rank;

            return (
              <div
                key={pt.year}
                className={`rounded-lg border p-3 bg-white ${
                  pt.year === selectedYear
                    ? 'border-primary ring-1 ring-primary/15'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-900 font-mono">{pt.year}</span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {pt.available ? `R${pt.round_no}` : '—'}
                  </span>
                </div>

                {pt.available ? (
                  <>
                    <div className="text-xs text-slate-500 flex justify-between">
                      <span>Open</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {Number(pt.opening_rank).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex justify-between mt-0.5">
                      <span>Close</span>
                      <span className="font-mono tabular-nums font-bold text-primary">
                        {Number(pt.closing_rank).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          cleared ? 'bg-primary' : 'bg-amber-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-400 py-2">Not offered</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Page Title & Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            JoSAA/CSAB Rank Predictor
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Calibrated admission probabilities powered by 5 years of official JoSAA Opening &amp;
            Closing Ranks (2021–2025). Currently evaluating{' '}
            <span className="font-semibold text-slate-800">
              {selectedYear} Round {activeRound}
            </span>
            .
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
          role="tablist"
          aria-label="Counseling predictor type"
        >
          <Link
            to="/rank-predictor"
            role="tab"
            aria-selected="true"
            className="px-4 py-2 text-xs font-semibold rounded-md bg-white text-primary shadow-sm whitespace-nowrap"
          >
            JoSAA Predictor
          </Link>
          <Link
            to="/csab-predictor"
            role="tab"
            aria-selected="false"
            className="px-4 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            CSAB Special Round
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Prediction Parameters */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
              <SlidersHorizontal className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold text-primary">Prediction Parameters</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="josaa-year" className="form-label">
                  Counseling Year (Official Archive)
                </label>
                <select
                  id="josaa-year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="form-input font-medium"
                >
                  {JOSAA_ARCHIVE_YEARS.map((opt) => (
                    <option key={opt.year} value={opt.year}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="josaa-exam" className="form-label">
                  Exam Type
                </label>
                <select
                  id="josaa-exam"
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                  className="form-input"
                >
                  <option value="JEE Main">JEE Main (NITs, IIITs, GFTIs)</option>
                  <option value="JEE Advanced">JEE Advanced (IITs)</option>
                </select>
              </div>

              <div>
                <label htmlFor="josaa-rank" className="form-label">
                  {examType === 'JEE Advanced'
                    ? 'JEE Advanced Rank'
                    : 'JEE Main Rank (CRL / Category)'}
                </label>
                <input
                  id="josaa-rank"
                  type="number"
                  min="1"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  placeholder="e.g., 15000"
                  required
                  className="form-input font-mono tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="josaa-category" className="form-label">
                  Category
                </label>
                <select
                  id="josaa-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input"
                >
                  {SEAT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="josaa-gender" className="form-label">
                  Gender
                </label>
                <select
                  id="josaa-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="form-input"
                >
                  {GENDER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="josaa-quota" className="form-label">
                    Quota
                  </label>
                  <select
                    id="josaa-quota"
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                    disabled={examType === 'JEE Advanced'}
                    className="form-input disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    {(QUOTA_OPTIONS[examType] || ['OS']).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="josaa-state" className="form-label">
                    Home State
                  </label>
                  <select
                    id="josaa-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    disabled={examType === 'JEE Advanced'}
                    className="form-input disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="">All States</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {examType === 'JEE Advanced' && (
                <label className="flex items-center gap-2.5 pt-1 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPreparatoryRank}
                    onChange={(e) => setIsPreparatoryRank(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  Include IIT Preparatory Rank cutoffs
                </label>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3"
                >
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  {isLoading ? 'Analyzing Cutoffs...' : 'Generate Prediction'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Panel: Validation Banner + KPI Strip + Results Table */}
        <div className="lg:col-span-8 space-y-6">
          {/* Probability Model Backtest Validation Disclosure */}
          {validationMetrics && (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowValidation((v) => !v)}
                aria-expanded={showValidation}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold text-slate-900">
                    Prediction Accuracy Check ({validationMetrics.train_years} &rarr;{' '}
                    {validationMetrics.test_year} Results)
                  </span>
                  <span className="hidden sm:inline text-xs font-mono text-slate-500">
                    &middot; Avg. error &plusmn;{validationMetrics.ece_pct}% &middot;{' '}
                    {Number(validationMetrics.programs_evaluated).toLocaleString('en-IN')} programs
                    checked
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
                  {showValidation ? 'Hide' : 'Accuracy Details'}
                  {showValidation ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>

              {showValidation && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/60">
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    To keep your admission chances realistic, we tested predictions built from{' '}
                    <strong>{validationMetrics.train_years}</strong> official JoSAA cutoffs against
                    actual <strong>{validationMetrics.test_year}</strong> Round 6 closing ranks
                    across{' '}
                    <strong>
                      {Number(validationMetrics.predictions_evaluated).toLocaleString('en-IN')}
                    </strong>{' '}
                    rank checks.
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(validationMetrics.calibration_bands || []).map((band) => (
                      <div
                        key={band.band}
                        className="rounded-lg border border-slate-200 bg-white p-3"
                      >
                        <p className="text-xs font-bold text-slate-900">{band.band}</p>
                        <div className="mt-2 space-y-1 text-xs">
                          <div className="flex justify-between text-slate-500">
                            <span>Predicted</span>
                            <span className="font-mono font-semibold text-slate-800">
                              {band.predictedAvgPct}%
                            </span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>2025 Actual</span>
                            <span className="font-mono font-bold text-primary">
                              {band.empiricalActualPct}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* KPI Summary Strip */}
          {searched && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 tracking-wide mb-1.5">
                  Total Options ({selectedYear})
                </p>
                <p className="text-3xl font-bold text-primary font-mono tabular-nums">
                  {stats.totalOptions}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 tracking-wide mb-1.5">
                  Safe &amp; Strong (&ge;60%)
                </p>
                <p className="text-3xl font-bold text-accent font-mono tabular-nums">
                  {stats.highProbability}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 tracking-wide mb-1.5">
                  {examType === 'JEE Advanced' ? 'IITs Available' : 'NITs Available'}
                </p>
                <p className="text-3xl font-bold text-primary font-mono tabular-nums">
                  {stats.premierInstitutes}
                </p>
              </div>
            </div>
          )}

          {/* Results Table Card */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Predicted Institutes</h2>
                {searched && !error && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Official JoSAA {selectedYear} Round {activeRound} cutoffs with 5-year trend
                    probability &middot; Click 5-Yr on any row to compare past cutoffs.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-52">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    placeholder="Filter institutes or branches..."
                    aria-label="Filter predicted institutes"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={filteredResults.length === 0}
                  className="btn-outline py-2 px-3 text-xs whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="py-20 text-center">
                  <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">
                    Checking {selectedYear} JoSAA cutoffs and 5-year trends...
                  </p>
                </div>
              ) : error ? (
                <div className="p-8 text-center text-red-700 bg-red-50/50 flex flex-col items-center gap-2">
                  <AlertCircle className="w-6 h-6" aria-hidden="true" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              ) : !searched ? (
                <div className="py-12 px-6">
                  <div className="text-center max-w-md mx-auto mb-8">
                    <BarChart3
                      className="w-10 h-10 text-slate-300 mx-auto mb-3"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">
                      5-Year Official JoSAA Archive Ready (2021–2025)
                    </h3>
                    <p className="text-sm text-slate-500">
                      Enter your JEE rank, category, and counseling year on the left to compute
                      calibrated admission probabilities and compare 5-year closing ranks.
                    </p>
                  </div>

                  {archiveSummary?.yearsMeta && (
                    <div className="border-t border-slate-100 pt-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Official JoSAA Archive (
                          {Number(archiveSummary.totalRecords).toLocaleString('en-IN')} records)
                        </p>
                        <a
                          href="/api/data/josaa-export?year=all"
                          download="josaa_official_cutoffs_2021_2025.csv"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                          Download Full 2021–2025 CSV
                        </a>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {JOSAA_ARCHIVE_YEARS.map((item) => {
                          const meta = archiveSummary.yearsMeta[String(item.year)];
                          return (
                            <div
                              key={item.year}
                              className="rounded-lg border border-slate-200 p-3 bg-slate-50/50 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-bold text-primary font-mono">
                                    {item.year}
                                  </span>
                                  <span className="text-[11px] font-mono text-slate-500">
                                    Round {meta?.finalRound ?? item.round}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 font-mono tabular-nums mt-1.5">
                                  {meta ? `${meta.recordCount.toLocaleString('en-IN')} cutoffs` : '—'}
                                </p>
                                {meta?.instituteCount ? (
                                  <p className="text-[11px] text-slate-500">
                                    {meta.instituteCount} institutes
                                  </p>
                                ) : null}
                              </div>
                              <a
                                href={`/api/data/josaa-export?year=${item.year}`}
                                download={`josaa_official_cutoffs_${item.year}.csv`}
                                className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                              >
                                <Download className="w-3 h-3" aria-hidden="true" />
                                CSV
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : dataSource === 'unconfigured' ? (
                <div className="py-16 px-6 text-center max-w-md mx-auto">
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    JoSAA Cutoff Data Temporarily Unavailable
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    We couldn&apos;t load the JoSAA cutoffs right now. Please refresh the page in a
                    moment to try again.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="btn-outline text-xs py-2"
                  >
                    Refresh Page
                  </button>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    No colleges matched your exact criteria in JoSAA {selectedYear}. Try switching
                    years, adjusting quota, or exploring the{' '}
                    <Link to="/csab-predictor" className="text-primary font-semibold underline">
                      CSAB Special Round Predictor
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="px-4 py-3.5">Institute Name</th>
                      <th className="px-3.5 py-3.5">Academic Program</th>
                      <th className="px-2.5 py-3.5">Quota</th>
                      <th className="px-3 py-3.5 text-right whitespace-nowrap">{selectedYear} Close</th>
                      <th className="px-3 py-3.5 text-right whitespace-nowrap">Calibrated Prob.</th>
                      <th className="px-3.5 py-3.5 text-right whitespace-nowrap">History</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredResults.slice(0, visibleCount).map((row, idx) => {
                      const rowKey =
                        row.id || `${row.institute_name}-${row.branch_name}-${idx}`;
                      const isExpanded = expandedRowKey === rowKey;
                      return (
                        <React.Fragment key={rowKey}>
                          <tr className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-4 py-4 font-semibold text-slate-900">
                              {row.institute_name}
                            </td>
                            <td className="px-3.5 py-4 text-slate-600">{row.branch_name}</td>
                            <td className="px-2.5 py-4 text-slate-600 font-mono text-xs">
                              {row.quota}
                            </td>
                            <td className="px-3 py-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {Number(row.closing_rank).toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-4 text-right whitespace-nowrap">
                              {renderCalibratedProbability(row)}
                            </td>
                            <td className="px-3.5 py-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleTrend(row, rowKey)}
                                aria-expanded={isExpanded}
                                aria-label={`View 5-year cutoff trend for ${row.institute_name} ${row.branch_name}`}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/5 border border-slate-200 rounded-md transition-colors"
                              >
                                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                                5-Yr
                                {isExpanded ? (
                                  <ChevronUp className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-3 h-3" aria-hidden="true" />
                                )}
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={6} className="p-0">
                                {renderFiveYearTrendPanel(row, rowKey)}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {searched && filteredResults.length > visibleCount && (
              <div className="px-6 py-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 15)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark"
                >
                  Load More Results ({filteredResults.length - visibleCount} remaining)
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

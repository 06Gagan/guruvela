// src/pages/RankPredictorPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Download,
  BarChart3,
  ChevronDown,
  Search,
  AlertCircle,
} from 'lucide-react';
import { getJosaaPredictions } from '../lib/dataService';
import { buildPredictionCsv, computePredictorStats } from '../lib/predictionUtils';
import { INDIAN_STATES } from '../data/counselingData';
import { JOSAA_PREDICTION_YEAR, JOSAA_PREDICTION_ROUND } from '../config/constants';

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
  'JEE Main': ['OS', 'HS', 'GO'],
  'JEE Advanced': ['AI'],
};

const GENDER_OPTIONS = [
  'Gender-Neutral',
  'Female-only (including Supernumerary)',
];

export default function RankPredictorPage() {
  const [searchParams] = useSearchParams();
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

  const [results, setResults] = useState([]);
  const [dataSource, setDataSource] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const autoRunDoneRef = useRef(false);

  useEffect(() => {
    document.title = 'JoSAA Rank Predictor | Guruvela';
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
      };

      if (!String(p.rank || '').trim()) {
        setError('Please enter your JEE rank to generate predictions.');
        setResults([]);
        setSearched(true);
        return;
      }

      setIsLoading(true);
      setError(null);
      setSearched(true);

      try {
        const { rows, source } = await getJosaaPredictions(p, {
          year: JOSAA_PREDICTION_YEAR,
          round: JOSAA_PREDICTION_ROUND,
        });
        setResults(rows || []);
        setDataSource(source);
        setVisibleCount(12);
      } catch (err) {
        setError(err.message || 'Failed to generate predictions.');
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    },
    [rank, examType, category, quota, gender, isPreparatoryRank, state]
  );

  // Auto-run if navigated from Chatbot with ?rank=...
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
      });
    }
  }, [searchParams, performSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch();
  };

  const handleExport = () => {
    if (filteredResults.length === 0) return;
    const csv = buildPredictionCsv(filteredResults, false);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guruvela_josaa_rank_${rank || 'list'}.csv`;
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

  const renderProbability = (label, tone) => {
    const style =
      tone === 'high'
        ? 'text-primary'
        : tone === 'medium'
          ? 'text-amber-700'
          : 'text-slate-500';
    const dot =
      tone === 'high'
        ? 'bg-primary'
        : tone === 'medium'
          ? 'bg-amber-600'
          : 'bg-slate-400';

    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style}`}>
        <span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </span>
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
            Analyze your chances based on historical counseling data ({JOSAA_PREDICTION_YEAR} Round{' '}
            {JOSAA_PREDICTION_ROUND}). Enter your details below for a data-driven admission forecast.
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
        <div className="lg:col-span-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-slate-100">
              <SlidersHorizontal className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-lg font-bold text-primary">Prediction Parameters</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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

        {/* Right Panel: KPI Summary + Predicted Institutes Table */}
        <div className="lg:col-span-8 space-y-6">
          {/* KPI Summary Strip */}
          {searched && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 tracking-wide mb-1.5">
                  Total Options
                </p>
                <p className="text-3xl font-bold text-primary font-mono tabular-nums">
                  {stats.totalOptions}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-5 text-center">
                <p className="text-xs font-semibold text-slate-500 tracking-wide mb-1.5">
                  High Probability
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
                {searched && !error && dataSource === 'reference' && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Showing curated {JOSAA_PREDICTION_YEAR} JoSAA Round {JOSAA_PREDICTION_ROUND} benchmark cutoffs.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-56">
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
                  className="btn-outline py-2 px-3 text-xs"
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
                    Evaluating historical cutoffs...
                  </p>
                </div>
              ) : error ? (
                <div className="p-8 text-center text-red-700 bg-red-50/50 flex flex-col items-center gap-2">
                  <AlertCircle className="w-6 h-6" aria-hidden="true" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              ) : !searched ? (
                <div className="py-20 px-6 text-center">
                  <BarChart3 className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    Ready for Prediction
                  </h3>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Enter your JEE rank, category, and quota on the left to inspect eligible
                    institutes and branches.
                  </p>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    No colleges matched your exact criteria. Try adjusting your filter text,
                    switching quota, or exploring the{' '}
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
                      <th className="px-6 py-3.5">Institute Name</th>
                      <th className="px-6 py-3.5">Academic Program</th>
                      <th className="px-4 py-3.5">Quota</th>
                      <th className="px-4 py-3.5 text-right">Closing Rank</th>
                      <th className="px-6 py-3.5 text-right">Probability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredResults.slice(0, visibleCount).map((row, idx) => (
                      <tr
                        key={row.id || `${row.institute_name}-${row.branch_name}-${idx}`}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {row.institute_name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">{row.branch_name}</td>
                        <td className="px-4 py-4 text-slate-600 font-mono text-xs">
                          {row.quota}
                        </td>
                        <td className="px-4 py-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {Number(row.closing_rank).toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          {renderProbability(row.probabilityLabel, row.probabilityTone)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {searched && filteredResults.length > visibleCount && (
              <div className="px-6 py-4 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 12)}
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

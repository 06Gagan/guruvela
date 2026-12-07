// src/pages/CsabRankPredictorPage.jsx
import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Download, ChevronDown, AlertCircle, SlidersHorizontal } from 'lucide-react';
import { getCsabPredictions } from '../lib/dataService';
import { buildPredictionCsv } from '../lib/predictionUtils';
import { INDIAN_STATES } from '../data/counselingData';
import { CSAB_PREDICTION_YEAR, CSAB_PREDICTION_ROUND } from '../config/constants';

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

const QUOTA_OPTIONS = ['OS', 'HS', 'GO'];
const GENDER_OPTIONS = ['Gender-Neutral', 'Female-only (including Supernumerary)'];

export default function CsabRankPredictorPage() {
  const [rank, setRank] = useState('');
  const [category, setCategory] = useState('OPEN');
  const [quota, setQuota] = useState('OS');
  const [gender, setGender] = useState('Gender-Neutral');
  const [state, setState] = useState('');

  const [results, setResults] = useState([]);
  const [dataSource, setDataSource] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const performSearch = useCallback(async () => {
    if (!String(rank || '').trim()) {
      setError('Please enter your JEE Main CRL rank.');
      setResults([]);
      setSearched(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearched(true);

    try {
      const { rows, source } = await getCsabPredictions(
        { rank, category, quota, gender, state },
        { year: CSAB_PREDICTION_YEAR, round: CSAB_PREDICTION_ROUND }
      );
      setResults(rows || []);
      setDataSource(source);
      setVisibleCount(12);
    } catch (err) {
      setError(err.message || 'Failed to fetch CSAB predictions.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [rank, category, quota, gender, state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch();
  };

  const filteredResults = results.filter((r) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.institute_name || '').toLowerCase().includes(q) ||
      (r.branch_name || '').toLowerCase().includes(q)
    );
  });

  const handleExport = () => {
    if (filteredResults.length === 0) return;
    const csv = buildPredictionCsv(filteredResults, true);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guruvela_csab_rank_${rank || 'list'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header & Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            CSAB Rank Predictor
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Forecast your NIT, IIIT, and GFTI admission prospects for CSAB Special Round{' '}
            {CSAB_PREDICTION_ROUND} ({CSAB_PREDICTION_YEAR}) using your JEE Main CRL rank.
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
            aria-selected="false"
            className="px-4 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            JoSAA Predictor
          </Link>
          <Link
            to="/csab-predictor"
            role="tab"
            aria-selected="true"
            className="px-4 py-2 text-xs font-semibold rounded-md bg-white text-primary shadow-sm whitespace-nowrap"
          >
            CSAB Special Round
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Card */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100">
              Your Details
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="csab-rank" className="form-label">
                  JEE Main CRL Rank
                </label>
                <input
                  id="csab-rank"
                  type="number"
                  min="1"
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  placeholder="Enter your rank e.g., 25000"
                  required
                  className="form-input font-mono tabular-nums"
                />
                <p className="text-xs text-slate-500 mt-1">
                  CSAB Special Rounds evaluate JEE Main CRL rank for all categories.
                </p>
              </div>

              <div>
                <label htmlFor="csab-category" className="form-label">
                  Category
                </label>
                <select
                  id="csab-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input"
                >
                  {SEAT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'OPEN' ? 'General / OPEN' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="csab-gender" className="form-label">
                  Gender
                </label>
                <select
                  id="csab-gender"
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
                  <label htmlFor="csab-quota" className="form-label">
                    Quota
                  </label>
                  <select
                    id="csab-quota"
                    value={quota}
                    onChange={(e) => setQuota(e.target.value)}
                    className="form-input"
                  >
                    {QUOTA_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="csab-state" className="form-label">
                    Home State
                  </label>
                  <select
                    id="csab-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="form-input"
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

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  {isLoading ? 'Analyzing CSAB Cutoffs...' : 'Predict Institutes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Table Panel */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Predicted Institutes</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing chances based on past CSAB Special Round {CSAB_PREDICTION_ROUND} data.
                </p>
              </div>
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Filter institutes or branches..."
                  aria-label="Filter CSAB predicted institutes"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  className="flex-1 sm:w-52 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={filteredResults.length === 0}
                  className="btn-outline py-2 px-3 text-xs"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="py-20 text-center">
                  <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-slate-500 font-medium">
                    Evaluating CSAB Special Round data...
                  </p>
                </div>
              ) : error ? (
                <div className="p-8 text-center text-red-700 bg-red-50/50 flex flex-col items-center gap-2">
                  <AlertCircle className="w-6 h-6" aria-hidden="true" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              ) : !searched ? (
                <div className="py-20 px-6 text-center">
                  <SlidersHorizontal
                    className="w-10 h-10 text-slate-300 mx-auto mb-3"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    Ready to Forecast Special Rounds
                  </h3>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Enter your JEE Main CRL rank and category on the left to inspect likely CSAB
                    vacant-seat allotments.
                  </p>
                </div>
              ) : dataSource === 'unconfigured' ? (
                <div className="py-16 px-6 text-center max-w-md mx-auto">
                  <h3 className="text-base font-bold text-slate-900 mb-1.5">
                    CSAB Cutoff Data Temporarily Unavailable
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    We couldn&apos;t load the CSAB Special Round cutoffs right now. Please refresh
                    the page in a moment or try the JoSAA Rank Predictor.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="btn-outline text-xs py-2"
                    >
                      Refresh Page
                    </button>
                    <Link to="/rank-predictor" className="btn-primary text-xs py-2">
                      Open JoSAA Predictor
                    </Link>
                  </div>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="py-16 px-6 text-center">
                  <p className="text-sm text-slate-600">
                    No matching CSAB institutes found for those filters. Try widening your quota or
                    clearing the filter text.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="px-6 py-3.5">Institute Name</th>
                      <th className="px-5 py-3.5">Academic Program Name</th>
                      <th className="px-4 py-3.5 text-right">Previous Closing Rank</th>
                      <th className="px-6 py-3.5">Probability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredResults.slice(0, visibleCount).map((row, idx) => {
                      const barColor =
                        row.probabilityTone === 'low' ? 'bg-red-600' : 'bg-primary';
                      const textColor =
                        row.probabilityTone === 'low' ? 'text-red-700' : 'text-primary';

                      return (
                        <tr
                          key={row.id || `${row.institute_name}-${idx}`}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900">
                              {row.institute_name}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Quota: {row.quota} &middot; {row.seat_type}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-slate-700">{row.branch_name}</td>
                          <td className="px-4 py-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {Number(row.closing_rank).toLocaleString('en-IN')}
                          </td>
                          <td className="px-6 py-4 min-w-[170px]">
                            <div className="flex items-center gap-3">
                              <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden shrink-0">
                                <div
                                  className={`h-full rounded-full ${barColor}`}
                                  style={{ width: `${row.probability}%` }}
                                />
                              </div>
                              <span className={`text-xs font-semibold whitespace-nowrap ${textColor}`}>
                                {row.probabilityLabel} ({row.probability}%)
                              </span>
                            </div>
                          </td>
                        </tr>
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

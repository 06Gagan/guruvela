// src/pages/PreferenceGuidesPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { getPreferenceGuidesList } from '../lib/dataService';

export default function PreferenceGuidesPage() {
  const [guides, setGuides] = useState([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await getPreferenceGuidesList();
      if (active) {
        setGuides(res.items || []);
        setConfigured(res.configured);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            Preference Guides
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Structured JoSAA and CSAB choice-filling frameworks built on 5 years of official
            closing ranks.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
          role="tablist"
          aria-label="Guides sections"
        >
          <Link
            to="/faqs"
            role="tab"
            aria-selected="false"
            className="px-3.5 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            FAQs &amp; Info
          </Link>
          <Link
            to="/preference-guides"
            role="tab"
            aria-selected="true"
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-white text-primary shadow-sm whitespace-nowrap"
          >
            Preference Guides
          </Link>
          <Link
            to="/how-to-use"
            role="tab"
            aria-selected="false"
            className="px-3.5 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            How to Use
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center bg-white rounded-xl border border-slate-200">
          <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Loading preference guides...</p>
        </div>
      ) : !configured ? (
        <div className="py-16 px-6 text-center bg-white rounded-xl border border-slate-200">
          <Compass className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Preference Guides Temporarily Unavailable
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed mb-5">
            We couldn&apos;t load the choice-filling guides right now. Please refresh the page in
            a moment or jump directly into the Rank Predictor.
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
              Open Rank Predictor
            </Link>
          </div>
        </div>
      ) : guides.length === 0 ? (
        <div className="py-16 px-6 text-center bg-white rounded-xl border border-slate-200 text-sm text-slate-600">
          Preference guides are currently being updated and will appear here shortly.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((guide, index) => {
            const Icon = index % 2 === 0 ? Compass : Layers;
            const highlights = Array.isArray(guide.highlights) ? guide.highlights : [];
            const predictorHref =
              guide.exam_type === 'JEE Advanced'
                ? '/rank-predictor?examType=JEE%20Advanced'
                : guide.exam_type === 'CSAB'
                  ? '/csab-predictor'
                  : '/rank-predictor';

            return (
              <article
                key={guide.id || guide.slug}
                className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 text-primary flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-primary bg-blue-50 border border-blue-200/80 px-2.5 py-1 rounded-md">
                    {guide.category || guide.exam_type}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 mb-2.5">{guide.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{guide.summary}</p>

                {highlights.length > 0 && (
                  <ul className="space-y-2 mb-6 flex-1">
                    {highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2
                          className="w-4 h-4 text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100 mt-auto">
                  {guide.related_slug && (
                    <Link
                      to={`/pages/${guide.related_slug}`}
                      className="btn-primary py-2.5 px-4 text-xs"
                    >
                      Read Full Guide
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  <Link to={predictorHref} className="btn-outline py-2.5 px-4 text-xs">
                    Open {guide.exam_type === 'CSAB' ? 'CSAB' : guide.exam_type} Predictor
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

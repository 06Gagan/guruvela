// src/pages/HowToUsePage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getHowToUseContent } from '../lib/dataService';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi-en', label: 'Hinglish' },
  { code: 'te-en', label: 'Tenglish' },
];

export default function HowToUsePage() {
  const { language, changeLanguage } = useLanguage();
  const [content, setContent] = useState(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'How to Use Guruvela | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const result = await getHowToUseContent(language);
      if (active) {
        setContent(result.data || null);
        setConfigured(result.configured);
        if (result.data?.title) {
          document.title = `${result.data.title} | Guruvela`;
        }
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [language]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            {content?.title || 'How to Use Guruvela'}
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Step-by-step multilingual walkthrough for JoSAA and CSAB admissions counseling on
            Guruvela.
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
            aria-selected="false"
            className="px-3.5 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            Preference Guides
          </Link>
          <Link
            to="/how-to-use"
            role="tab"
            aria-selected="true"
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-white text-primary shadow-sm whitespace-nowrap"
          >
            How to Use
          </Link>
        </div>
      </div>

      {/* Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div
          className="inline-flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200"
          role="group"
          aria-label="Guide language"
        >
          {LANG_OPTIONS.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => changeLanguage(opt.code)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                language === opt.code
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Link to="/rank-predictor" className="btn-primary py-2.5 px-4 text-xs">
          Open Rank Predictor
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Guide Content */}
      <div className="bg-white rounded-xl border border-slate-200 p-7 sm:p-10">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Loading step-by-step guide...</p>
          </div>
        ) : !configured ? (
          <div className="py-14 text-center max-w-lg mx-auto">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Walkthrough Temporarily Unavailable
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              We couldn&apos;t load the step-by-step guide right now. Please refresh the page in a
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
        ) : !content ? (
          <div className="py-14 text-center max-w-md mx-auto">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 mb-1.5">Guide Not Available Yet</h2>
            <p className="text-sm text-slate-600">
              This walkthrough isn&apos;t available in the selected language yet. Please switch to
              English above.
            </p>
          </div>
        ) : (
          <article className="prose prose-slate max-w-none prose-headings:text-primary prose-a:text-primary prose-strong:text-slate-900">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content.content_markdown}</ReactMarkdown>
          </article>
        )}
      </div>
    </div>
  );
}
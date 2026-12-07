// src/pages/FAQListPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  GraduationCap,
  FileText,
  BookOpen,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getFaqArticles } from '../lib/dataService';
import { FALLBACK_FAQ_ACCORDIONS, FALLBACK_DOCUMENTS } from '../data/counselingData';

export default function FAQListPage() {
  const { language } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [openFaqId, setOpenFaqId] = useState('faq-josaa-vs-csab');

  useEffect(() => {
    document.title = 'FAQs & Information Center | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const data = await getFaqArticles(language);
      if (active) setArticles(data || []);
    };
    load();
    return () => {
      active = false;
    };
  }, [language]);

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            FAQs &amp; Information Center
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Comprehensive guidance and answers for your JoSAA and CSAB admissions journey. Find
            documents, procedural guides, and clear rules.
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
            aria-selected="true"
            className="px-3.5 py-2 text-xs font-semibold rounded-md bg-white text-primary shadow-sm whitespace-nowrap"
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
            aria-selected="false"
            className="px-3.5 py-2 text-xs font-semibold rounded-md text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            How to Use
          </Link>
        </div>
      </div>

      {/* Main 2-column Layout matching guidesection.png */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 cols: Accordion Groups + Knowledge Base Articles */}
        <div className="lg:col-span-8 space-y-6">
          {FALLBACK_FAQ_ACCORDIONS.map((group) => (
            <section
              key={group.section}
              className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7"
            >
              <div className="flex items-center gap-2.5 pb-4 mb-2 border-b border-slate-100">
                {group.section.includes('Document') ? (
                  <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
                ) : (
                  <GraduationCap className="w-5 h-5 text-primary" aria-hidden="true" />
                )}
                <h2 className="text-xl font-bold text-primary">{group.section}</h2>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="py-4 first:pt-2 last:pb-0">
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                      >
                        <span className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-primary transition-colors">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-primary' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-slate-600 leading-relaxed pr-6">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Detailed Knowledge Base Articles */}
          {articles.length > 0 && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7">
              <div className="flex items-center gap-2.5 pb-4 mb-3 border-b border-slate-100">
                <BookOpen className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="text-xl font-bold text-primary">In-Depth Counseling Articles</h2>
              </div>

              <ul className="divide-y divide-slate-100">
                {articles.map((article) => (
                  <li key={`${article.slug}-${article.language}`}>
                    <Link
                      to={`/pages/${article.slug}`}
                      className="py-3.5 flex items-center justify-between gap-4 group"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 group-hover:text-primary transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 capitalize">
                          {article.page_type || 'Guide'} &middot; Counseling Reference
                        </p>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-slate-400 group-hover:text-primary shrink-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right 4 cols: Essential Documents + Step-by-Step Guides CTA */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 pb-3 mb-4 border-b border-slate-100">
              Essential Documents
            </h2>
            <ul className="space-y-4">
              {FALLBACK_DOCUMENTS.slice(0, 3).map((doc) => (
                <li key={doc.id}>
                  <a
                    href={doc.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 group"
                  >
                    <FileText
                      className="w-4 h-4 text-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-primary group-hover:underline leading-snug">
                        {doc.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {doc.requirement || 'Official JoSAA format'}
                      </p>
                    </div>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-4 border-t border-slate-100">
              <Link
                to="/josaa-documents"
                className="text-xs font-semibold text-primary hover:text-primary-dark inline-flex items-center gap-1"
              >
                View all official documents <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="bg-blue-50/70 rounded-xl border border-blue-200/80 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-2">Step-by-Step Guides</h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              Detailed walkthroughs of the rank predictor, preference ordering, and counseling
              portal workflow.
            </p>
            <Link to="/how-to-use" className="btn-primary w-full py-2.5 text-xs">
              View How to Use Guide
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
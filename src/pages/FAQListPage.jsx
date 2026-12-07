// src/pages/FAQListPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  FileText,
  BookOpen,
  ExternalLink,
  Database,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getFaqArticles, getDocumentsList } from '../lib/dataService';

export default function FAQListPage() {
  const { language } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'FAQs & Information Center | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const [faqRes, docRes] = await Promise.all([
        getFaqArticles(language),
        getDocumentsList(),
      ]);
      if (active) {
        setArticles(faqRes.items || []);
        setDocuments(docRes.items || []);
        setConfigured(faqRes.configured || docRes.configured);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [language]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            FAQs &amp; Information Center
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Verified JoSAA and CSAB knowledge base articles and official certificate formats
            fetched live from Supabase.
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

      {/* Main 2-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 cols: Supabase Knowledge Base Articles */}
        <div className="lg:col-span-8">
          <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-2.5 pb-4 mb-3 border-b border-slate-100">
              <BookOpen className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-xl font-bold text-primary">Counseling Guides &amp; FAQs</h2>
            </div>

            {loading ? (
              <div className="py-14 text-center">
                <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-500">Loading knowledge base from Supabase...</p>
              </div>
            ) : !configured ? (
              <div className="py-12 text-center max-w-md mx-auto">
                <Database className="w-9 h-9 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-900 mb-1.5">
                  Supabase Database Connection Required
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  FAQs and multilingual counseling articles are stored in Supabase&apos;s{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                    content_pages
                  </code>{' '}
                  table. Configure <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">DATABASE_URL</code>{' '}
                  to load live guides.
                </p>
              </div>
            ) : articles.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No published FAQ or guide articles found for the selected language.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {articles.map((article) => (
                  <li key={`${article.slug}-${article.language}`}>
                    <Link
                      to={`/pages/${article.slug}`}
                      className="py-4 flex items-center justify-between gap-4 group"
                    >
                      <div>
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-primary transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 capitalize">
                          {article.page_type || 'Guide'} &middot; Verified Counseling Reference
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
            )}
          </section>
        </div>

        {/* Right 4 cols: Live Essential Documents + Step-by-Step Guides CTA */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 pb-3 mb-4 border-b border-slate-100">
              Essential Documents
            </h2>
            {documents.length > 0 ? (
              <ul className="space-y-4">
                {documents.slice(0, 4).map((doc) => (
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
                        {doc.description && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                            {doc.description}
                          </p>
                        )}
                      </div>
                      <ExternalLink
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-primary shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                {configured
                  ? 'No official documents are currently listed.'
                  : 'Connect Supabase to view verified JoSAA certificate links.'}
              </p>
            )}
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
// src/pages/ContentPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Database } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { getContentArticle } from '../lib/dataService';

export default function ContentPage() {
  const { slug } = useParams();
  const { language } = useLanguage();
  const [article, setArticle] = useState(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await getContentArticle(slug, language);
      if (active) {
        setArticle(res.data || null);
        setConfigured(res.configured);
        if (res.data?.title) document.title = `${res.data.title} | Guruvela`;
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug, language]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <Database className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h1 className="text-xl font-bold text-slate-900 mb-2">
            Supabase Database Connection Required
          </h1>
          <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto">
            Counseling articles are loaded directly from Supabase&apos;s{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              content_pages
            </code>{' '}
            table. Configure <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">DATABASE_URL</code>{' '}
            in secrets to read this guide.
          </p>
          <Link to="/faqs" className="btn-primary text-xs">
            Back to FAQs &amp; Guides
          </Link>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-3">Article Not Found</h1>
          <p className="text-sm text-slate-600 mb-6">
            The requested counseling guide could not be located in Supabase.
          </p>
          <Link to="/faqs" className="btn-primary text-xs">
            Back to FAQs &amp; Guides
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      <Link
        to="/faqs"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Back to FAQs &amp; Guides
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 p-7 sm:p-10">
        <p className="text-xs font-semibold text-slate-500 capitalize mb-2">
          {article.page_type || 'Guide'} &middot; Guruvela Knowledge Base
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary pb-5 mb-6 border-b border-slate-200">
          {article.title}
        </h1>
        <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-primary">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content_markdown}</ReactMarkdown>
        </div>
      </div>
    </article>
  );
}
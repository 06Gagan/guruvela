// src/pages/AboutUsPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowRight, Database, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  getStaticPageContent,
  getMentorsList,
  resolveMentorAvatarUrl,
} from '../lib/dataService';

const LANG_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi-en', label: 'Hinglish' },
  { code: 'te-en', label: 'Tenglish' },
];

export default function AboutUsPage() {
  const { language, changeLanguage } = useLanguage();
  const [pageData, setPageData] = useState(null);
  const [configured, setConfigured] = useState(true);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'About Us | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const [contentRes, mentorsRes] = await Promise.all([
        getStaticPageContent('about-us', language),
        getMentorsList(),
      ]);
      if (active) {
        setPageData(contentRes.data || null);
        setConfigured(contentRes.configured);
        setMentors((mentorsRes.items || []).slice(0, 4));
        if (contentRes.data?.title) {
          document.title = `${contentRes.data.title} | Guruvela`;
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-12">
      {/* Header & Language Switcher */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary leading-tight mb-3">
            {pageData?.title || 'About Guruvela'}
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            Built by IIT and NIT students to bring transparent, data-backed JoSAA and CSAB
            counseling guidance to JEE aspirants across India.
          </p>
        </div>

        <div
          className="inline-flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 self-start"
          role="group"
          aria-label="About page language"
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
      </section>

      {/* Main About Content from Supabase static_page_content */}
      <section className="bg-white rounded-xl border border-slate-200 p-7 sm:p-10">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Loading About Us from Supabase...</p>
          </div>
        ) : !configured ? (
          <div className="py-14 text-center max-w-lg mx-auto">
            <Database className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Supabase Database Connection Required
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The About Us narrative is served directly from the{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                static_page_content
              </code>{' '}
              table in Supabase. Add <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">DATABASE_URL</code>{' '}
              in environment secrets to load live institutional content.
            </p>
          </div>
        ) : !pageData ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No About Us content entry found in Supabase for the selected language.
          </div>
        ) : (
          <article className="prose prose-slate max-w-none prose-headings:text-primary prose-a:text-primary prose-strong:text-slate-900">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{pageData.content_markdown}</ReactMarkdown>
          </article>
        )}
      </section>

      {/* Verified Supabase Mentors Preview (Only rendered when real DB records exist) */}
      {mentors.length > 0 && (
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-1.5">
                Meet Our Mentors
              </h2>
              <p className="text-sm text-slate-600">
                Real verified mentors synced live from our Supabase mentor directory.
              </p>
            </div>
            <Link
              to="/mentors"
              className="text-xs font-semibold text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              View All Mentors <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mentors.map((mentor) => {
              const avatarUrl = resolveMentorAvatarUrl(mentor);
              const initials = (mentor.name || 'M')
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0].toUpperCase())
                .join('');

              return (
                <Link
                  key={mentor.id}
                  to="/mentors"
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-[4/4] bg-slate-100 overflow-hidden flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={mentor.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0b275c] to-primary flex flex-col items-center justify-center text-white p-5">
                        <div className="w-14 h-14 rounded-full border border-white/30 bg-white/10 flex items-center justify-center font-display text-xl font-bold">
                          {initials}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors">
                      {mentor.name}
                    </h3>
                    {mentor.branch && (
                      <p className="text-xs font-medium text-slate-600 mt-0.5">{mentor.branch}</p>
                    )}
                    {mentor.state && (
                      <p className="text-xs text-slate-500 mt-0.5">{mentor.state}</p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {mentors.length === 0 && !loading && (
        <section className="bg-slate-50 rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <p className="text-sm text-slate-600">
              Explore our verified IIT &amp; NIT mentor directory on the Mentors page.
            </p>
          </div>
          <Link to="/mentors" className="btn-outline py-2 px-4 text-xs shrink-0">
            Open Mentors Directory
          </Link>
        </section>
      )}
    </div>
  );
}
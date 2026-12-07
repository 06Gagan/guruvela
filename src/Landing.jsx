// src/Landing.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, GraduationCap, Map, ArrowRight, ShieldCheck } from 'lucide-react';
import ChatInterface from './components/Chatbot/ChatInterface';
import { getSiteStats } from './lib/dataService';
import { HOME_FAQS } from './lib/seoConfig';

const COUNSELING_TOPICS = [
  {
    title: 'JEE Main College Predictor (NIT, IIIT & GFTI)',
    description:
      'Analyze Home State, Other State, and All India quota cutoffs across all 31 NITs, 26 IIITs, and GFTIs using official 2021–2025 JoSAA opening and closing ranks.',
    to: '/rank-predictor',
    cta: 'Open JoSAA Rank Predictor',
  },
  {
    title: 'JEE Advanced IIT Cutoff & Branch Analyzer',
    description:
      'Compare Computer Science (CSE), Electrical, Mechanical, and core engineering closing ranks across all 23 IITs by category (OPEN, GEN-EWS, OBC-NCL, SC, ST) and gender pool.',
    to: '/rank-predictor',
    cta: 'Check IIT Cutoffs',
  },
  {
    title: 'CSAB Special Round Vacant Seat Predictor',
    description:
      'Estimate NIT, IIIT, and GFTI admission chances for CSAB Special Rounds 1 & 2 using your JEE Main CRL rank and historical CSAB closing ranks.',
    to: '/csab-predictor',
    cta: 'Launch CSAB Predictor',
  },
  {
    title: 'JoSAA Document Verification & Formats',
    description:
      'Access the official JoSAA & CSAB document checklist including Class 10/12 marksheets, OBC-NCL, GEN-EWS, SC/ST, PwD, and Medical Certificate annexures.',
    to: '/josaa-documents',
    cta: 'View Document Formats',
  },
  {
    title: 'Choice Filling & Preference Order Guides',
    description:
      'Order your JoSAA and CSAB choice list systematically with college-vs-branch comparison guides and Freeze, Float, and Slide decision rules.',
    to: '/preference-guides',
    cta: 'Read Preference Guides',
  },
  {
    title: '1-on-1 IIT, NIT & IIIT Peer Mentorship',
    description:
      'Speak directly with verified IIT, NIT, and IIIT senior students and alumni for personalized JEE counseling, campus insights, and preference review.',
    to: '/mentors',
    cta: 'Browse Verified Mentors',
  },
];

export default function Landing() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    getSiteStats().then((data) => {
      if (active && data) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full bg-slate-50">
      {/* Hero Section with Integrated Guruvela Assistant */}
      <section className="pt-14 pb-20 md:pt-20 md:pb-24 px-4 sm:px-6 bg-gradient-to-b from-white to-slate-50 border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight text-primary leading-none mb-4">
            Guruvela
            <span className="block font-sans text-base sm:text-lg md:text-xl font-semibold tracking-normal text-slate-800 mt-4">
              JoSAA &amp; CSAB Rank Predictor, Cutoff Analysis &amp; IIT/NIT Counseling
            </span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10">
            Predict your IIT, NIT, IIIT, and GFTI admission chances from JEE Main and JEE Advanced
            ranks. Built on 5 years of official JoSAA &amp; CSAB opening and closing ranks,
            backtested probabilities, official document checklists, and verified peer mentorship.
          </p>

          {/* Flagship AI Counseling Assistant Card */}
          <div className="max-w-3xl mx-auto h-[490px] sm:h-[520px] rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden text-left">
            <ChatInterface />
          </div>

          {/* Direct Secondary Paths */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
            <Link
              to="/rank-predictor"
              className="text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              JoSAA Rank Predictor <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              &middot;
            </span>
            <Link
              to="/csab-predictor"
              className="text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              CSAB Special Round Predictor <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              &middot;
            </span>
            <Link
              to="/josaa-documents"
              className="text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              Official JoSAA Documents <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Systematic Application Architecture — Pure Data-Driven Panels */}
      <section className="py-20 md:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Data-Driven JoSAA &amp; CSAB Counseling Platform
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Every JEE Main &amp; JEE Advanced college prediction, IIT/NIT mentor profile,
              document checklist, and choice-filling guide is backed by verified counseling records.
            </p>
          </div>

          <div className="space-y-8">
            {/* Pillar 1: 5-Year Calibrated Rank Predictor */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/80 text-primary flex items-center justify-center mb-5">
                  <BarChart3 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  5-Year Calibrated JEE College &amp; Rank Predictor
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Evaluate your IIT, NIT, IIIT, and GFTI admission probability across 2021–2025
                  official JoSAA Opening &amp; Closing Ranks and CSAB Special Rounds. Each program
                  is scored using its 5-year cutoff volatility and walk-forward backtested
                  calibration.
                </p>
                <Link
                  to="/rank-predictor"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                >
                  Run JoSAA Rank Analysis
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Official JoSAA Archive (2021–2025)
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                      Backtested on 2025
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">JoSAA Cutoff Records</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-primary mt-1">
                        {stats?.josaaCutoffs
                          ? Number(stats.josaaCutoffs).toLocaleString('en-IN')
                          : '52,480'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">5-Yr Program Profiles</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-primary mt-1">
                        {stats?.programProfiles
                          ? Number(stats.programProfiles).toLocaleString('en-IN')
                          : '14,235'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">Calibration Error (ECE)</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-accent mt-1">
                        {stats?.backtestEcePct ? `${stats.backtestEcePct}%` : '3.69%'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">2025 Programs Validated</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                        {stats?.programsEvaluated
                          ? Number(stats.programsEvaluated).toLocaleString('en-IN')
                          : '10,816'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Pillar 2: Expert Mentorship */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 lg:order-2">
                <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/80 text-primary flex items-center justify-center mb-5">
                  <GraduationCap className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  Verified IIT, NIT &amp; IIIT Peer Mentorship
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Connect directly with verified senior students and alumni from IITs, NITs, and
                  IIITs who have navigated JoSAA &amp; CSAB choice filling firsthand. Book 1-on-1
                  engineering admissions counseling or join structured group mentoring sessions.
                </p>
                <Link
                  to="/mentors"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                >
                  Find an IIT or NIT Mentor
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <div className="lg:col-span-6 lg:order-1">
                <div className="rounded-xl border border-slate-200 bg-primary text-white p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-white/15 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                      Peer Mentorship Network
                    </span>
                    <span className="text-xs font-mono text-white/80">IIT · NIT · IIIT</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-white/10 border border-white/15 p-4">
                      <p className="text-xs text-blue-100">Verified Mentors</p>
                      <p className="text-2xl font-bold font-mono tabular-nums mt-1">
                        {stats?.activeMentors ? stats.activeMentors : 'Live DB'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/10 border border-white/15 p-4">
                      <p className="text-xs text-blue-100">Session Formats</p>
                      <p className="text-lg font-bold mt-1">1-on-1 &amp; Group</p>
                    </div>
                  </div>
                  <p className="text-xs text-blue-100/90 leading-relaxed">
                    Every mentor profile, institution credential, and booking link is loaded live
                    from the Guruvela directory.
                  </p>
                </div>
              </div>
            </div>

            {/* Pillar 3: Preference Guides & Official Documents */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/80 text-primary flex items-center justify-center mb-5">
                  <Map className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  JoSAA Choice Filling Guides &amp; Official Document Formats
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Access structured JoSAA preference list guides, official OBC-NCL, GEN-EWS, SC/ST,
                  PwD, and Medical certificate formats, plus multilingual Freeze, Float &amp; Slide
                  walkthroughs in English, Hinglish, and Tenglish.
                </p>
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    to="/preference-guides"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                  >
                    Browse Preference Guides
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    to="/josaa-documents"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary transition-colors"
                  >
                    JoSAA Document Checklist
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-6 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Knowledge Repository
                    </span>
                    <span className="text-xs font-mono text-slate-500">EN · HI · TE</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">Multilingual Guides</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-primary mt-1">
                        {stats?.multilingualGuides ? stats.multilingualGuides : 'Live DB'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg border border-slate-200 p-4">
                      <p className="text-xs font-medium text-slate-500">Official Formats</p>
                      <p className="text-2xl font-bold font-mono tabular-nums text-primary mt-1">
                        {stats?.officialDocuments ? stats.officialDocuments : 'Live DB'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete JoSAA & CSAB Counseling Coverage — Semantic Search & Internal Link Hub */}
      <section className="py-16 md:py-20 px-4 sm:px-6 bg-white border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
              Complete JoSAA &amp; CSAB Counseling Tools for JEE Aspirants
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Explore every engineering admissions resource needed from JEE Main and JEE Advanced
              result day through final physical reporting at IITs, NITs, IIITs, and GFTIs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COUNSELING_TOPICS.map((topic) => (
              <article
                key={topic.title}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{topic.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">{topic.description}</p>
                </div>
                <Link
                  to={topic.to}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark"
                >
                  {topic.cta}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions — Aligned with Schema.org FAQPage JSON-LD */}
      <section className="py-16 md:py-20 px-4 sm:px-6 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
                JoSAA &amp; CSAB Counseling FAQs
              </h2>
              <p className="text-slate-600 text-sm sm:text-base">
                Quick answers to the most common JEE rank predictor, cutoff, and document questions.
              </p>
            </div>
            <Link
              to="/faqs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark shrink-0"
            >
              View All FAQs &amp; Guides
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <dl className="space-y-4">
            {HOME_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <dt className="text-base font-bold text-slate-900 mb-2">{faq.question}</dt>
                <dd className="text-sm text-slate-600 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}

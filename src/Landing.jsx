// src/Landing.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, GraduationCap, Map, ArrowRight, ShieldCheck } from 'lucide-react';
import ChatInterface from './components/Chatbot/ChatInterface';
import { getSiteStats } from './lib/dataService';

export default function Landing() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    document.title = 'Guruvela — JoSAA & CSAB Admissions Counseling';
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
          <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight text-primary leading-none mb-5">
            Guruvela
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10">
            Navigate the complexities of JoSAA &amp; CSAB admissions with precision. Official
            5-year cutoff data, calibrated probabilities, and IIT/NIT peer mentorship in one
            systematic platform.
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
              CSAB Special Round <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              &middot;
            </span>
            <Link
              to="/josaa-documents"
              className="text-primary hover:text-primary-dark inline-flex items-center gap-1"
            >
              Official Document Formats <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Systematic Application Architecture — Pure Data-Driven Panels (Zero Unbacked Stock Photos) */}
      <section className="py-20 md:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Systematic Application Architecture
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Every prediction, mentor profile, document checklist, and preference guide is served
              directly from verified counseling data.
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
                  5-Year Calibrated Rank Predictor
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Evaluate your admission probability across 2021–2025 official JoSAA Opening &amp;
                  Closing Ranks and CSAB Special Rounds. Each program is scored using its 5-year
                  cutoff volatility and walk-forward backtested calibration.
                </p>
                <Link
                  to="/rank-predictor"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                >
                  Run Analysis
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
                <h3 className="text-2xl font-bold text-slate-900 mb-3">Expert Mentorship</h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Connect directly with verified senior students and alumni from IITs, NITs, and
                  IIITs who have navigated choice filling firsthand. Book 1-on-1 guidance or join
                  structured group counseling sessions.
                </p>
                <Link
                  to="/mentors"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                >
                  Find a Mentor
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
                    from the Guruvela Supabase directory.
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
                  Preference Guides &amp; Official Documents
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                  Access structured choice-filling dossiers, official JoSAA certificate formats,
                  and multilingual counseling walkthroughs in English, Hinglish, and Tenglish.
                </p>
                <div className="flex flex-wrap items-center gap-5">
                  <Link
                    to="/preference-guides"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                  >
                    Browse Guides
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    to="/josaa-documents"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary transition-colors"
                  >
                    Document Checklist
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
    </div>
  );
}

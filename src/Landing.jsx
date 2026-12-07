// src/Landing.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, GraduationCap, Map, ArrowRight } from 'lucide-react';
import ChatInterface from './components/Chatbot/ChatInterface';

const ARCHITECTURE_PILLARS = [
  {
    id: 'predictor',
    icon: BarChart3,
    title: 'Rank Predictor',
    description:
      'Analyze verified historical JoSAA Round 6 and CSAB Special Round cutoffs across IITs, NITs, IIITs, and GFTIs to benchmark your realistic admission options.',
    cta: 'Run Analysis',
    to: '/rank-predictor',
    image: '/src/assets/images/editorial_rank_analytics_1796604527203.jpg',
    imageAlt: 'Analytical admission cutoff trend chart displayed on a studio monitor',
    reverse: false,
  },
  {
    id: 'mentorship',
    icon: GraduationCap,
    title: 'Expert Mentorship',
    description:
      'Connect with senior students and alumni from IITs, NITs, and IIITs who have navigated choice filling firsthand. Receive grounded guidance on branch vs. campus trade-offs.',
    cta: 'Find a Mentor',
    to: '/mentors',
    image: '/src/assets/images/editorial_mentorship_session_1796604527888.jpg',
    imageAlt: 'Academic advisor reviewing engineering admission checklists with a student',
    reverse: true,
  },
  {
    id: 'guides',
    icon: Map,
    title: 'Preference Guides',
    description:
      'Access structured choice-filling dossiers, official JoSAA document checklists, and step-by-step walkthroughs to lock a confident preference order before deadlines.',
    cta: 'Browse Guides',
    to: '/preference-guides',
    image: '/src/assets/images/editorial_preference_dossier_1796604527110.jpg',
    imageAlt: 'Printed university preference dossiers and digital tablet on a slate desk',
    reverse: false,
  },
];

export default function Landing() {
  useEffect(() => {
    document.title = 'Guruvela — JoSAA & CSAB Admissions Counseling';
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
            Navigate the complexities of JoSAA &amp; CSAB admissions with precision. Authority,
            historical cutoff data, and expert IIT/NIT guidance combined in one systematic platform.
          </p>

          {/* Flagship AI Counseling Assistant Card */}
          <div className="max-w-3xl mx-auto h-[490px] sm:h-[520px] rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden text-left">
            <ChatInterface />
          </div>

          {/* Direct Secondary Paths */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-600">
            <Link to="/rank-predictor" className="text-primary hover:text-primary-dark inline-flex items-center gap-1">
              JoSAA Rank Predictor <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <span className="text-slate-300" aria-hidden="true">&middot;</span>
            <Link to="/csab-predictor" className="text-primary hover:text-primary-dark inline-flex items-center gap-1">
              CSAB Special Round <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <span className="text-slate-300" aria-hidden="true">&middot;</span>
            <Link to="/josaa-documents" className="text-primary hover:text-primary-dark inline-flex items-center gap-1">
              Official Document Formats <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Systematic Application Architecture */}
      <section className="py-20 md:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Systematic Application Architecture
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Our platform decomposes the admissions process into clear, data-driven steps.
            </p>
          </div>

          <div className="space-y-8">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div
                    className={`lg:col-span-6 ${
                      pillar.reverse ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/80 text-primary flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
                      {pillar.description}
                    </p>
                    <Link
                      to={pillar.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-dark transition-colors group"
                    >
                      {pillar.cta}
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>

                  <div
                    className={`lg:col-span-6 ${
                      pillar.reverse ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                      <img
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

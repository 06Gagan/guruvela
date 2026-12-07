// src/pages/AboutUsPage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Eye, BarChart3, Landmark, FileCheck2, ArrowRight } from 'lucide-react';
import { FALLBACK_ABOUT_US, FALLBACK_MENTORS } from '../data/counselingData';

const WHY_ITEMS = [
  {
    icon: BarChart3,
    title: 'Data-Driven Predictor',
    description:
      'Analyze multi-year JoSAA Round 6 and CSAB Special Round closing ranks to gauge realistic admission probabilities across every quota.',
  },
  {
    icon: Landmark,
    title: 'IIT & NIT Expertise',
    description:
      'Our mentors are students and graduates from premier IITs, NITs, and IIITs offering practical campus and curriculum insights.',
  },
  {
    icon: FileCheck2,
    title: 'Authentic Narratives',
    description:
      'Zero hype or inflated cutoff promises—only transparent verification checklists, honest branch reviews, and clear choice-filling steps.',
  },
];

export default function AboutUsPage() {
  useEffect(() => {
    document.title = 'About Us | Guruvela';
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-16">
      {/* Split Hero matching ContactOrFooter.png */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary leading-tight mb-5">
            {FALLBACK_ABOUT_US.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mb-8">
            {FALLBACK_ABOUT_US.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/how-to-use" className="btn-primary py-3 px-6 text-xs">
              Our Methodology
            </Link>
            <Link to="/mentors" className="btn-outline py-3 px-6 text-xs">
              Meet the Mentors
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/11] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <img
              src="/src/assets/images/editorial_preference_dossier_1796604527110.jpg"
              alt="Structured academic dossiers and counseling analytics"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Unified Mission & Vision Card */}
      <section className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 relative">
        <div>
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-primary flex items-center justify-center mb-4">
            <Flag className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-primary mb-3">Our Mission</h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {FALLBACK_ABOUT_US.mission}
          </p>
        </div>

        <div className="md:border-l md:border-slate-200 md:pl-12">
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-primary flex items-center justify-center mb-4">
            <Eye className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-primary mb-3">Our Vision</h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {FALLBACK_ABOUT_US.vision}
          </p>
        </div>
      </section>

      {/* Why Choose Guruvela */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-primary mb-2">Why Choose Guruvela</h2>
          <p className="text-sm sm:text-base text-slate-600">
            A systematic approach to a complex counseling season, built for ambitious engineering
            applicants.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WHY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-primary flex items-center justify-center mb-4">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Meet the Experts Strip */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-primary mb-1.5">Meet the Experts</h2>
            <p className="text-sm text-slate-600">
              The grounded peer mentorship behind your counseling strategy.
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
          {FALLBACK_MENTORS.slice(0, 4).map((mentor) => (
            <Link
              key={mentor.id}
              to="/mentors"
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/4] bg-gradient-to-br from-slate-900 via-[#0b275c] to-primary flex flex-col items-center justify-center text-white p-5">
                <div className="w-14 h-14 rounded-full border border-white/30 bg-white/10 flex items-center justify-center font-display text-xl font-bold mb-2">
                  {mentor.initials}
                </div>
                <span className="text-xs text-white/80 font-medium">{mentor.institute}</span>
              </div>
              <div className="p-4">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-primary transition-colors">
                  {mentor.name}
                </h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">{mentor.branch}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
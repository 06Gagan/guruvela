// src/pages/PreferenceGuidesPage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Layers, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE';

const TRANSLATIONS = {
  en: {
    pageTitle: 'Preference Guides',
    pageDescription:
      'Access structured preference lists and ordering principles for JoSAA and CSAB choice filling, grounded in historical cutoffs, placement outcomes, and campus ecosystems.',
    jeeMainTitle: 'JEE Main Preference Dossier (NITs, IIITs & GFTIs)',
    jeeMainDesc:
      'Ordered choice-filling blueprints segmented by CRL rank bands (Top 5k, 5k–15k, 15k–35k, 35k–80k+) balancing Home State and Other State quotas.',
    jeeAdvTitle: 'JEE Advanced Preference Dossier (All 23 IITs)',
    jeeAdvDesc:
      'Structured comparison across Old IIT core branches, 2nd-generation IIT tech programs (Hyderabad, Indore, Mandi, Ropar), and dual-degree pathways.',
    joinCta: 'Access Dossier via Community',
    note: 'Join our verified WhatsApp community to receive updated 2025–2026 preference sheets and live round alerts.',
  },
  'hi-en': {
    pageTitle: 'Preference Guides',
    pageDescription:
      'JoSAA aur CSAB choice filling ke liye curated preference lists aur ordering principles access karein, jo pichhle saalon ke cutoffs aur branch reputation par based hain.',
    jeeMainTitle: 'JEE Main Preference Dossier (NITs, IIITs & GFTIs)',
    jeeMainDesc:
      'CRL rank bands ke hisaab se NITs, IIITs aur GFTIs ka verified preference order — Home State aur Other State quota balance ke saath.',
    jeeAdvTitle: 'JEE Advanced Preference Dossier (All 23 IITs)',
    jeeAdvDesc:
      'Old IITs ke core branches aur 2nd-gen IITs (Hyderabad, Indore, Mandi, Ropar) ke tech branches ka clear comparison.',
    joinCta: 'WhatsApp Community se Access Karein',
    note: 'Updated preference sheets aur live counseling alerts ke liye hamari WhatsApp community join karein.',
  },
  'te-en': {
    pageTitle: 'Preference Guides',
    pageDescription:
      'JoSAA mariyu CSAB choice filling kosam historical cutoffs mariyu branch value adharanga tayaru chesina preference lists ni access cheyandi.',
    jeeMainTitle: 'JEE Main Preference Dossier (NITs, IIITs & GFTIs)',
    jeeMainDesc:
      'CRL rank ranges prakaram NITs, IIITs mariyu GFTIs choice order — Home State mariyu Other State quotas balance tho.',
    jeeAdvTitle: 'JEE Advanced Preference Dossier (All 23 IITs)',
    jeeAdvDesc:
      'Old IIT core branches vs 2nd-gen IIT (Hyderabad, Indore, Mandi, Ropar) tech programs comparison.',
    joinCta: 'Community ద్వారా Access Cheyandi',
    note: 'Updated preference sheets mariyu counseling updates kosam maa WhatsApp community lo join avvandi.',
  },
};

const GOLDEN_RULES = [
  {
    title: '01. Order strictly by true preference, never by predicted rank',
    detail:
      'JoSAA allocates from choice #1 downward. Putting a safe college above a dream college permanently blocks upgrades via Float.',
  },
  {
    title: '02. Build a 3-tier safety matrix (Reach, Target, Safe)',
    detail:
      'Include 20% aspirational choices above your rank, 50% target choices around your closing rank, and 30% safe backups well below your rank.',
  },
  {
    title: '03. Verify institute-specific dual-degree & 5-year durations',
    detail:
      'Check whether an entry is 4-Year B.Tech or 5-Year Dual Degree / BS-MS before locking—especially across IIT Kharagpur, IIT BHU, and IIIT Gwalior.',
  },
];

export default function PreferenceGuidesPage() {
  const { language } = useLanguage();
  const ui = TRANSLATIONS[language] || TRANSLATIONS.en;

  useEffect(() => {
    document.title = 'Preference Guides | Guruvela';
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            {ui.pageTitle}
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            {ui.pageDescription}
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

      {/* Two Primary Dossier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <article className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-primary flex items-center justify-center mb-5">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-3">{ui.jeeMainTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-1">{ui.jeeMainDesc}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary py-2.5 text-xs"
            >
              {ui.joinCta}
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <Link to="/rank-predictor" className="btn-outline py-2.5 text-xs">
              Open JEE Main Predictor
            </Link>
          </div>
        </article>

        <article className="bg-white rounded-xl border border-slate-200 p-7 flex flex-col">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-primary flex items-center justify-center mb-5">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-3">{ui.jeeAdvTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-1">{ui.jeeAdvDesc}</p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary py-2.5 text-xs"
            >
              {ui.joinCta}
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <Link
              to="/rank-predictor?examType=JEE%20Advanced"
              className="btn-outline py-2.5 text-xs"
            >
              Open IIT Predictor
            </Link>
          </div>
        </article>
      </div>

      {/* Choice Filling Architecture Rules */}
      <section className="bg-white rounded-xl border border-slate-200 p-7 sm:p-8 mb-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">
          Core Choice-Filling Principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GOLDEN_RULES.map((rule) => (
            <div key={rule.title} className="space-y-2">
              <div className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-primary shrink-0 mt-1"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{rule.title}</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pl-6">{rule.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-5 text-sm text-slate-700">
        <span className="font-semibold text-primary">Note:</span> {ui.note}
      </div>
    </div>
  );
}

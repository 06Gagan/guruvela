// src/pages/HowToUsePage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Map,
  Bot,
  Lightbulb,
  Search,
  Bookmark,
  Columns3,
  Check,
  MessageSquare,
} from 'lucide-react';

export default function HowToUsePage() {
  useEffect(() => {
    document.title = 'How to Use Guruvela | Guruvela';
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header + Sub-nav */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            How to Use Guruvela
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Master your JoSAA and CSAB admissions workflow with our step-by-step guide to rank
            predictors, preference guides, and AI counseling assistance.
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

      <div className="space-y-8">
        {/* Step 1 + Navy Pro Tip Card matching howtouse.png */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-7 h-7 rounded-md bg-slate-100 text-primary font-mono text-sm font-bold flex items-center justify-center">
                1
              </span>
              <TrendingUp className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-primary">Rank Predictors</h2>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Accurately gauge your standing across IITs, NITs, IIITs, and GFTIs with verified
              cutoff data.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">Enter Your Rank</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Input your JEE Main CRL / Category rank or JEE Advanced rank accurately into the
                    predictor form.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Select Category &amp; Quota
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Filter by OPEN, OBC-NCL, EWS, SC/ST, gender pool, and Home State (HS) vs. Other
                    State (OS).
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">
                    Review &amp; Export CSV
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Evaluate High, Medium, and Reach probability bands and export your shortlist for
                    choice filling.
                  </p>
                </div>
              </div>

              <div className="md:col-span-6">
                <div className="aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src="/src/assets/images/editorial_rank_analytics_1796604527203.jpg"
                    alt="Cutoff trend analysis visual"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          <aside className="lg:col-span-4 bg-primary text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <Lightbulb className="w-6 h-6 text-white/90 mb-4" aria-hidden="true" />
              <h2 className="text-xl font-bold text-white mb-3">Pro Tip</h2>
              <p className="text-sm text-blue-100 leading-relaxed mb-6">
                Compare both your JoSAA Round 6 forecast and CSAB Special Round forecast before
                locking choices. Knowing your backup options prevents panic freezing in Round 1.
              </p>
            </div>
            <Link
              to="/rank-predictor"
              className="inline-flex items-center justify-center px-4 py-2.5 bg-white text-primary text-xs font-bold rounded-lg hover:bg-slate-100 transition-colors self-start"
            >
              Open Rank Predictor
            </Link>
          </aside>
        </div>

        {/* Step 2: Preference Guides */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="w-7 h-7 rounded-md bg-slate-100 text-primary font-mono text-sm font-bold flex items-center justify-center">
              2
            </span>
            <Map className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-primary">Preference Guides</h2>
          </div>
          <p className="text-sm text-slate-600 mb-6">
            Navigate institutional profiles and build a defensible preference order.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-lg border border-slate-200 p-5 bg-slate-50/40">
              <div className="w-9 h-9 rounded-md bg-primary text-white flex items-center justify-center mb-4">
                <Search className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">1. Explore Cutoffs</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Inspect closing ranks across IITs, NITs, and IIITs along with Home State advantages.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-5 bg-slate-50/40">
              <div className="w-9 h-9 rounded-md bg-primary text-white flex items-center justify-center mb-4">
                <Bookmark className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">2. Shortlist Tiers</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Group branches into Reach, Target, and Safety tiers using exported CSV workbooks.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-5 bg-slate-50/40">
              <div className="w-9 h-9 rounded-md bg-primary text-white flex items-center justify-center mb-4">
                <Columns3 className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">3. Verify Documents</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Prepare Annexure 7 medical certificates and post-April 1 category certificates early.
              </p>
            </div>
          </div>
        </section>

        {/* Step 3: AI Counseling Assistant */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-7 h-7 rounded-md bg-slate-100 text-primary font-mono text-sm font-bold flex items-center justify-center">
                3
              </span>
              <Bot className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-primary">AI Counseling Assistant</h2>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Instant 24/7 guidance on JoSAA rules, documents, and rank queries in English,
              Hinglish, or Tenglish.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 mb-6">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                Type your JEE rank and category for immediate college matches.
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                Clarify Freeze, Float, Slide, and CSAB surrender rules on demand.
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                Switch seamlessly between English, Hinglish, and Tenglish anytime.
              </li>
            </ul>
            <Link to="/" className="btn-outline text-xs py-2.5">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Start a Conversation
            </Link>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 pb-2 border-b border-slate-200">
                <Bot className="w-4 h-4 text-primary" aria-hidden="true" />
                Guruvela Assistant Preview
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs text-slate-700 max-w-[85%]">
                Hello! Ask me about JoSAA documents, Freeze/Float/Slide, or share your JEE rank.
              </div>
              <div className="bg-primary text-white rounded-lg p-3 text-xs ml-auto max-w-[85%]">
                My JEE Main rank is 15000 OPEN category. What NITs can I target?
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
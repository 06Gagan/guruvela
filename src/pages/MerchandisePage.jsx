// src/pages/MerchandisePage.jsx
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShoppingBag, ArrowLeft } from 'lucide-react';

const MERCHANDISE_STORE_URL = 'https://www.capracool.com/campus';

export default function MerchandisePage() {
  useEffect(() => {
    document.title = 'Official Merchandise Store | Guruvela';

    // Automatically redirect when opened directly as a top-level page;
    // when embedded inside an iframe preview, keep the safe launch button visible.
    let isEmbedded = false;
    try {
      isEmbedded = window.self !== window.top;
    } catch {
      isEmbedded = true;
    }

    if (!isEmbedded) {
      window.location.replace(MERCHANDISE_STORE_URL);
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
      <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200/70 text-primary flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-primary mb-3">
          Guruvela Official Campus Merchandise
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg mx-auto mb-8">
          Our campus apparel and IIT/NIT college merchandise is hosted at our official Capracool
          Campus storefront. Continue below to browse and place orders.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={MERCHANDISE_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary py-3 px-6 text-sm"
          >
            Continue to Capracool Campus Store
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <Link to="/" className="btn-outline py-3 px-5 text-sm">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Guruvela
          </Link>
        </div>

        <p className="text-xs font-mono text-slate-400 mt-6">{MERCHANDISE_STORE_URL}</p>
      </div>
    </div>
  );
}

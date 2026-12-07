// src/components/Layout/Header.jsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const MERCHANDISE_URL = 'https://www.capracool.com/campus';

const NAV_ITEMS = [
  { label: 'Predictor', to: '/rank-predictor', matches: ['/rank-predictor', '/csab-predictor'] },
  { label: 'Guides', to: '/faqs', matches: ['/faqs', '/preference-guides', '/how-to-use', '/pages'] },
  { label: 'Documents', to: '/josaa-documents', matches: ['/josaa-documents'] },
  { label: 'Mentors', to: '/mentors', matches: ['/mentors'] },
  { label: 'Merchandise', href: MERCHANDISE_URL, external: true, matches: ['/merchandise'] },
  { label: 'About', to: '/about-us', matches: ['/about-us'] },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const isItemActive = (item) =>
    item.matches.some((prefix) =>
      location.pathname === prefix || location.pathname.startsWith(`${prefix}/`)
    );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-2xl font-bold tracking-tight text-primary whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          Guruvela
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 text-slate-600 border-transparent hover:text-primary"
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-primary border-primary font-semibold'
                    : 'text-slate-600 border-transparent hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="hidden md:flex items-center shrink-0">
          <Link to="/rank-predictor" className="btn-primary py-2 px-4 text-xs">
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 text-slate-700 hover:text-primary rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 shadow-lg"
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            if (item.external) {
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-primary"
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-slate-100 text-primary font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/rank-predictor"
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full py-2.5 text-sm"
            >
              Get Started
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

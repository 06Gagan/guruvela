// src/components/Layout/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div>
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-primary inline-block"
          >
            Guruvela
          </Link>
          <p className="text-xs text-slate-600 mt-1">
            JoSAA &amp; CSAB Rank Predictor &middot; JEE Main &amp; JEE Advanced Counseling for
            IITs, NITs, IIITs &amp; GFTIs
          </p>
          <p className="text-xs text-slate-500 mt-1">
            &copy; {new Date().getFullYear()} Guruvela Admissions Counseling. All rights reserved.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
        >
          <Link to="/rank-predictor" className="hover:text-primary transition-colors">
            JoSAA Rank Predictor
          </Link>
          <Link to="/csab-predictor" className="hover:text-primary transition-colors">
            CSAB Predictor
          </Link>
          <Link to="/mentors" className="hover:text-primary transition-colors">
            IIT/NIT Mentors
          </Link>
          <Link to="/josaa-documents" className="hover:text-primary transition-colors">
            JoSAA Documents
          </Link>
          <Link to="/preference-guides" className="hover:text-primary transition-colors">
            Preference Guides
          </Link>
          <Link to="/faqs" className="hover:text-primary transition-colors">
            FAQs
          </Link>
          <Link to="/how-to-use" className="hover:text-primary transition-colors">
            How to Use
          </Link>
          <a
            href="https://www.capracool.com/campus"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Merchandise
          </a>
          <Link to="/about-us" className="hover:text-primary transition-colors">
            About Us
          </Link>
        </nav>
      </div>
    </footer>
  );
}

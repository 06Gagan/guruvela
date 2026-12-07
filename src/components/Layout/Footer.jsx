// src/components/Layout/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-auto bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-primary inline-block"
          >
            Guruvela
          </Link>
          <p className="text-xs text-slate-500 mt-1">
            &copy; {new Date().getFullYear()} Guruvela Admissions Counseling. All rights reserved.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600"
        >
          <Link to="/faqs" className="hover:text-primary transition-colors">
            FAQs
          </Link>
          <Link to="/how-to-use" className="hover:text-primary transition-colors">
            How to Use
          </Link>
          <Link to="/preference-guides" className="hover:text-primary transition-colors">
            Preference Guides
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

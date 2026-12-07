// src/pages/JosaaDocumentsPage.jsx
import React, { useState, useEffect } from 'react';
import { FileText, ExternalLink, AlertCircle, Database } from 'lucide-react';
import { getDocumentsList } from '../lib/dataService';

export default function JosaaDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [configured, setConfigured] = useState(true);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Official JoSAA & CSAB Documents | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const res = await getDocumentsList();
      if (active) {
        setDocuments(res.items || []);
        setConfigured(res.configured);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredDocs = documents.filter((doc) => {
    if (filter === 'All') return true;
    return (doc.category || 'JoSAA').toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
            Official Counseling Documents
          </h1>
          <p className="text-slate-600 text-base max-w-2xl leading-relaxed">
            Verified certificate formats and official business rules required during JoSAA and CSAB
            online reporting and physical institute verification.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start"
          role="group"
          aria-label="Filter documents by authority"
        >
          {['All', 'JoSAA', 'CSAB'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === tab
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Advisory Notice */}
      <div className="mb-8 p-4 sm:p-5 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-3 text-sm text-amber-900">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          All certificate annexures listed below follow the official JoSAA and CSAB portal formats.
          Ensure OBC-NCL and GEN-EWS certificates are issued on or after <strong>April 1</strong>{' '}
          of the admission year.
        </p>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-16 text-center">
            <div className="w-8 h-8 border-2 border-primary/25 border-t-primary rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500">Loading document checklist from Supabase...</p>
          </div>
        ) : !configured ? (
          <div className="py-16 px-6 text-center max-w-lg mx-auto">
            <Database className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Supabase Database Connection Required
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Official JoSAA certificate links are fetched directly from the{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">document</code>{' '}
              table in Supabase. Configure{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">DATABASE_URL</code>{' '}
              in environment secrets to load the document directory.
            </p>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No documents found for the selected category filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="px-6 py-3.5">Document Title</th>
                  <th className="px-6 py-3.5 hidden md:table-cell">Verification Details</th>
                  <th className="px-6 py-3.5 text-right">Official Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-start gap-3">
                        <FileText
                          className="w-4 h-4 text-primary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>
                          <div className="font-semibold text-slate-900">{doc.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {doc.category || 'JoSAA'}
                            {doc.requirement ? ` · ${doc.requirement}` : ''}
                          </div>
                          {doc.description && (
                            <p className="text-xs text-slate-600 mt-1.5 md:hidden leading-relaxed">
                              {doc.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 hidden md:table-cell leading-relaxed max-w-md">
                      {doc.description}
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap align-top">
                      <a
                        href={doc.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline py-2 px-3.5 text-xs"
                      >
                        View Format
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
// src/pages/MentorsPage.jsx
import React, { useState, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getMentorsList } from '../lib/dataService';
import MentorCard from '../components/Mentors/MentorCard';

const SPECIALTY_FILTERS = [
  'All',
  'IITs',
  'NITs',
  'CSAB Strategy',
  'Branch Selection',
  'Documents & Verification',
];

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE';

export default function MentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Mentors | Guruvela';
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const data = await getMentorsList();
      if (active) {
        setMentors(data || []);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredMentors = mentors.filter((m) => {
    if (selectedFilter === 'All') return true;
    const specialties = m.specialties || [];
    const textBlob = `${m.institute || ''} ${m.branch || ''} ${m.bio || ''}`.toLowerCase();
    if (specialties.includes(selectedFilter)) return true;
    if (selectedFilter === 'IITs') return /\biit\b/i.test(textBlob);
    if (selectedFilter === 'NITs') return /\b(nit|iiit)\b/i.test(textBlob);
    return false;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
          Connect with Expert Mentors
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Find the right senior guide to navigate your JoSAA and CSAB choice filling. Our mentors
          are students and alumni from premier IITs, NITs, and IIITs.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-slate-200">
        <span className="text-xs font-semibold text-slate-500 mr-2">Filter by Speciality:</span>
        {SPECIALTY_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setSelectedFilter(filter)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              selectedFilter === filter
                ? 'bg-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-primary hover:text-primary'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
              <div className="aspect-[4/3] bg-slate-100 rounded-lg mb-4" />
              <div className="h-5 bg-slate-100 rounded w-1/2 mb-2" />
              <div className="h-4 bg-slate-100 rounded w-3/4 mb-4" />
              <div className="h-10 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filteredMentors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 text-sm mb-4">
            No mentors match the selected filter right now.
          </p>
          <button
            type="button"
            onClick={() => setSelectedFilter('All')}
            className="btn-outline text-xs py-2"
          >
            Show All Mentors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>
      )}

      {/* Community Guidance Banner */}
      <section className="mt-14 bg-white rounded-xl border border-slate-200 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Join the Open Peer &amp; Mentor Community
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Prefer collaborative counseling discussions? Join our active WhatsApp counseling group
            to ask round-by-round doubts and access curated preference lists.
          </p>
        </div>
        <a
          href={WHATSAPP_COMMUNITY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary py-3 px-6"
        >
          Join WhatsApp Community
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
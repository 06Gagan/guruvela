// src/pages/MentorsPage.jsx
import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { getMentorsList } from '../lib/dataService';
import MentorCard from '../components/Mentors/MentorCard';

const INSTITUTE_FILTERS = ['All', 'IIT', 'NIT', 'IIIT'];

export default function MentorsPage() {
  const [mentors, setMentors] = useState([]);
  const [configured, setConfigured] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const result = await getMentorsList();
      if (active) {
        setMentors(result.items || []);
        setConfigured(result.configured);
        setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredMentors = mentors.filter((m) => {
    const blob = `${m.name || ''} ${m.branch || ''} ${m.state || ''}`.toLowerCase();
    const matchesSearch = !searchQuery.trim() || blob.includes(searchQuery.trim().toLowerCase());
    if (!matchesSearch) return false;
    if (selectedFilter === 'All') return true;
    return new RegExp(`\\b${selectedFilter}\\b`, 'i').test(m.branch || '');
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
      {/* Header */}
      <div className="max-w-3xl mb-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary mb-3">
          Connect with Verified Mentors
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Book 1-on-1 counseling or group guidance sessions with active IIT, NIT, and IIIT
          mentors loaded directly from the Guruvela mentor directory.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 mr-1">Filter by Institute:</span>
          {INSTITUTE_FILTERS.map((filter) => (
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
              {filter === 'All' ? 'All Mentors' : `${filter}s`}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search name, branch, or state..."
          aria-label="Search mentors"
          className="form-input sm:w-64 text-xs py-2"
        />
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
      ) : !configured ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center max-w-xl mx-auto">
          <Users className="w-9 h-9 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 mb-2">
            Mentor Profiles Are Temporarily Unavailable
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed mb-5">
            We couldn&apos;t load our verified IIT, NIT, and IIIT mentor directory right now.
            Please refresh the page in a moment to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-outline text-xs py-2"
          >
            Refresh Page
          </button>
        </div>
      ) : filteredMentors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 text-sm mb-4">
            No mentors match the current filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedFilter('All');
              setSearchQuery('');
            }}
            className="btn-outline text-xs py-2"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>
      )}
    </div>
  );
}
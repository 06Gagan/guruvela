// src/components/Mentors/MentorCard.jsx
import React, { useState } from 'react';
import { ArrowUpRight, ExternalLink, Users } from 'lucide-react';
import { resolveMentorAvatarUrl } from '../../lib/dataService';

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export default function MentorCard({ mentor }) {
  const [imgFailed, setImgFailed] = useState(false);

  const resolvedUrl = resolveMentorAvatarUrl(mentor);
  const imageUrl = !imgFailed ? resolvedUrl : null;
  const firstName = (mentor.name || 'Mentor').trim().split(/\s+/)[0];
  const initials = getInitials(mentor.name);

  return (
    <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-shadow hover:shadow-md h-full">
      {/* Portrait Area — Loaded Strictly From Supabase Storage `profilepic` Bucket */}
      <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 relative overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`Portrait of ${mentor.name}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0b275c] to-primary flex flex-col items-center justify-center p-6 text-white">
            <div className="w-16 h-16 rounded-full border border-white/30 bg-white/10 flex items-center justify-center font-display text-2xl font-bold tracking-wider mb-3">
              {initials}
            </div>
            <p className="text-xs font-semibold text-white/85 tracking-wide text-center line-clamp-2">
              {mentor.branch || 'Verified Mentor'}
            </p>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-lg font-bold text-slate-900 leading-snug">
            {(mentor.name || '').trim()}
          </h3>
          {mentor.linkedin_url && (
            <a
              href={mentor.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${mentor.name} LinkedIn profile`}
              className="text-slate-400 hover:text-primary transition-colors p-1 -mr-1 shrink-0"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
        </div>

        <p className="text-xs font-semibold text-primary mb-2 leading-relaxed">
          {mentor.branch || 'Engineering Mentor'}
        </p>

        {mentor.state && (
          <p className="text-xs text-slate-500 mb-5">Home State: {mentor.state}</p>
        )}

        <div className="mt-auto space-y-2.5">
          {mentor.google_form_link_1_to_1 && (
            <a
              href={mentor.google_form_link_1_to_1}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full py-2.5 text-xs"
            >
              1-on-1 Session with {firstName}
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          {mentor.group_guidance_link && (
            <a
              href={mentor.group_guidance_link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline w-full py-2 text-xs"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Group Guidance
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
// src/components/Mentors/MentorCard.jsx
import React, { useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';

const WHATSAPP_COMMUNITY_URL = 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE';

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

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const hasRemoteImg = Boolean(supabaseUrl && mentor.profile_image_path && !imgFailed);
  const imageUrl = hasRemoteImg
    ? `${supabaseUrl}/storage/v1/object/public/profilepic/${
        mentor.profile_image_path.startsWith('/')
          ? mentor.profile_image_path.substring(1)
          : mentor.profile_image_path
      }`
    : null;

  const firstName = (mentor.name || 'Mentor').split(' ')[0];
  const connectUrl = mentor.google_form_link_1_to_1 || mentor.group_guidance_link || WHATSAPP_COMMUNITY_URL;
  const initials = mentor.initials || getInitials(mentor.name);

  return (
    <article className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-shadow hover:shadow-md h-full">
      {/* Editorial Portrait Area */}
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
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0b275c] to-primary flex flex-col items-center justify-center p-6 text-white relative">
            <div
              className="absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              aria-hidden="true"
            />
            <div className="w-16 h-16 rounded-full border border-white/30 bg-white/10 flex items-center justify-center font-display text-2xl font-bold tracking-wider mb-3 relative z-10">
              {initials}
            </div>
            <p className="text-xs font-semibold text-white/85 tracking-wide relative z-10 text-center">
              {mentor.institute || 'IIT / NIT Mentor'}
            </p>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-lg font-bold text-slate-900 leading-snug">{mentor.name}</h3>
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

        <p className="text-xs font-semibold text-primary mb-2">
          {mentor.institute ? `${mentor.branch} · ${mentor.institute}` : mentor.branch || 'Engineering Mentor'}
        </p>

        <div className="text-xs text-slate-500 mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          {mentor.state && <span>{mentor.state}</span>}
          {mentor.specialties && mentor.specialties.length > 0 && (
            <>
              {mentor.state && <span aria-hidden="true">&middot;</span>}
              <span>{mentor.specialties.join(' / ')}</span>
            </>
          )}
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-1">
          {mentor.bio ||
            `Engineering mentor guiding JoSAA and CSAB candidates on choice filling, branch comparisons, and campus life.`}
        </p>

        <a
          href={connectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full py-2.5 text-xs"
        >
          Connect with {firstName}
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
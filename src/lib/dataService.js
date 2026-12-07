// src/lib/dataService.js
// Strictly database-backed data layer: tries Server PostgreSQL (/api/data/*) -> Supabase JS.
// Contains ZERO dummy mentors, ZERO dummy documents, and ZERO hardcoded fake content.
import { supabase, isSupabaseConfigured } from './supabase';
import {
  filterAndScoreJosaaCutoffs,
  filterAndScoreCsabCutoffs,
} from './predictionUtils';

async function tryServerPayload(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const json = await res.json();
    if (json && json.configured) {
      return json;
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveMentorAvatarUrl(mentor) {
  if (!mentor) return null;
  if (mentor.profile_image_url && /^https?:\/\//i.test(mentor.profile_image_url)) {
    return mentor.profile_image_url;
  }
  const raw = mentor.profile_image_path;
  if (!raw || !String(raw).trim()) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (isSupabaseConfigured && supabase) {
    const { data } = supabase.storage.from('profilepic').getPublicUrl(raw.replace(/^\/+/, ''));
    return data?.publicUrl || null;
  }
  return null;
}

export async function getSiteStats() {
  const payload = await tryServerPayload('/api/data/site-stats');
  if (payload?.data) return payload.data;

  // Direct Supabase fallback (used on static deployments like Vercel where Express server.ts is not mounted)
  if (isSupabaseConfigured && supabase) {
    try {
      const [cutoffs, stats, csab, mentors, docs, pages, validation] = await Promise.all([
        supabase.from('college_cutoffs').select('*', { count: 'exact', head: true }),
        supabase.from('program_cutoff_stats').select('*', { count: 'exact', head: true }),
        supabase.from('csab_college_cutoffs').select('*', { count: 'exact', head: true }),
        supabase.from('mentors').select('*', { count: 'exact', head: true }).eq('active', true),
        supabase.from('document').select('*', { count: 'exact', head: true }),
        supabase.from('content_pages').select('*', { count: 'exact', head: true }),
        supabase
          .from('probability_model_validations')
          .select('accuracy_pct, ece_pct, programs_evaluated')
          .order('evaluated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      return {
        josaaCutoffs: cutoffs.count || 0,
        programProfiles: stats.count || 0,
        csabCutoffs: csab.count || 0,
        activeMentors: mentors.count || 0,
        officialDocuments: docs.count || 0,
        multilingualGuides: pages.count || 0,
        backtestAccuracyPct: Number(validation.data?.accuracy_pct || 0),
        backtestEcePct: Number(validation.data?.ece_pct || 0),
        programsEvaluated: Number(validation.data?.programs_evaluated || 0),
      };
    } catch (err) {
      console.warn('Supabase site-stats fallback failed:', err);
    }
  }

  return null;
}

export async function getProbabilityValidation() {
  const payload = await tryServerPayload('/api/data/probability-validation');
  if (payload?.data) return payload.data;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from('probability_model_validations')
        .select('*')
        .order('evaluated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) return data;
    } catch (err) {
      console.warn('Supabase probability validation query failed:', err);
    }
  }
  return null;
}

export async function getJosaaArchiveSummary() {
  const payload = await tryServerPayload('/api/data/josaa-summary');
  if (payload?.meta) return payload.meta;

  if (isSupabaseConfigured && supabase) {
    try {
      const years = [2025, 2024, 2023, 2022, 2021];
      const finalRoundByYear = { 2025: 6, 2024: 5, 2023: 6, 2022: 6, 2021: 6 };
      const counts = await Promise.all(
        years.map((yr) =>
          supabase
            .from('college_cutoffs')
            .select('*', { count: 'exact', head: true })
            .eq('year', yr)
        )
      );
      const yearsMeta = {};
      let totalRecords = 0;
      const availableYears = [];
      years.forEach((yr, idx) => {
        const count = counts[idx]?.count || 0;
        if (count > 0) {
          totalRecords += count;
          availableYears.push(yr);
          yearsMeta[String(yr)] = {
            year: yr,
            finalRound: finalRoundByYear[yr] || 6,
            recordCount: count,
          };
        }
      });
      if (totalRecords > 0) {
        return {
          source: 'Supabase (Official JoSAA NIC Archive)',
          totalRecords,
          years: availableYears,
          yearsMeta,
        };
      }
    } catch (err) {
      console.warn('Supabase josaa-summary fallback failed:', err);
    }
  }

  return null;
}

export async function getJosaaFiveYearTrend(criteria) {
  const payload = await tryServerPayload('/api/data/josaa-trends', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(criteria),
  });
  if (Array.isArray(payload?.trend)) return payload.trend;

  if (isSupabaseConfigured && supabase && criteria?.institute_name && criteria?.branch_name) {
    try {
      const { data, error } = await supabase
        .from('college_cutoffs')
        .select('year, round_no, opening_rank, closing_rank')
        .ilike('institute_name', String(criteria.institute_name).trim())
        .ilike('branch_name', String(criteria.branch_name).trim())
        .eq('quota', criteria.quota || 'OS')
        .eq('seat_type', criteria.seat_type || 'OPEN')
        .eq('gender', criteria.gender || 'Gender-Neutral')
        .eq('is_preparatory', Boolean(criteria.is_preparatory))
        .order('year', { ascending: true });

      if (!error && Array.isArray(data)) {
        const byYear = new Map(data.map((r) => [Number(r.year), r]));
        return [2021, 2022, 2023, 2024, 2025].map((yr) => {
          const found = byYear.get(yr);
          return found
            ? {
                year: yr,
                round_no: Number(found.round_no),
                opening_rank: Number(found.opening_rank),
                closing_rank: Number(found.closing_rank),
                available: true,
              }
            : { year: yr, round_no: null, opening_rank: null, closing_rank: null, available: false };
        });
      }
    } catch (err) {
      console.warn('Supabase josaa-trends fallback failed:', err);
    }
  }

  return [];
}

export async function getJosaaPredictions(params, { year = 2025, round = 6 } = {}) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive rank.');
  }

  // 1. Server PostgreSQL (with 5-year calibrated probability join) or Official Scraped JoSAA Archive
  const serverPayload = await tryServerPayload('/api/data/predictions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...params, year, round }),
  });
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return {
      rows: filterAndScoreJosaaCutoffs(serverPayload.data, params),
      source: serverPayload.source || 'database',
    };
  }

  // 2. Client Supabase JS fallback (when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured)
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('college_cutoffs')
      .select(
        'institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, is_preparatory, id, exam_type, state'
      )
      .eq('year', year)
      .eq('exam_type', params.examType)
      .eq('seat_type', params.category)
      .eq('is_preparatory', Boolean(params.isPreparatoryRank))
      .gte('closing_rank', Math.max(1, Math.round(userRankInt * 0.72)));

    if (params.state && params.quota === 'HS') {
      query = query.ilike('state', params.state).eq('quota', 'HS');
    } else if (params.state && params.quota === 'OS') {
      query = query.neq('state', params.state).eq('quota', 'OS');
    } else if (params.quota) {
      query = query.eq('quota', params.quota);
    }
    if (params.gender) {
      query = query.eq('gender', params.gender);
    }

    const { data, error } = await query.order('closing_rank', { ascending: true }).limit(250);
    if (!error && Array.isArray(data)) {
      let enriched = data;
      try {
        const institutes = [...new Set(data.map((r) => r.institute_name))];
        if (institutes.length > 0) {
          const { data: statsRows } = await supabase
            .from('program_cutoff_stats')
            .select(
              'institute_name, branch_name, quota, seat_type, gender, is_preparatory, years_observed, weighted_closing_rank, std_closing_rank, cv_ratio, trend_slope, confidence_tier'
            )
            .in('institute_name', institutes)
            .eq('seat_type', params.category)
            .eq('is_preparatory', Boolean(params.isPreparatoryRank));

          if (Array.isArray(statsRows) && statsRows.length > 0) {
            const statsMap = new Map();
            for (const s of statsRows) {
              const key = [
                s.institute_name.toLowerCase(),
                s.branch_name.toLowerCase(),
                s.quota,
                s.seat_type,
                s.gender,
                Boolean(s.is_preparatory),
              ].join('||');
              statsMap.set(key, s);
            }
            enriched = data.map((row) => {
              const key = [
                String(row.institute_name || '').toLowerCase(),
                String(row.branch_name || '').toLowerCase(),
                row.quota,
                row.seat_type,
                row.gender,
                Boolean(row.is_preparatory),
              ].join('||');
              const st = statsMap.get(key);
              return st
                ? {
                    ...row,
                    years_observed: st.years_observed,
                    weighted_closing_rank: st.weighted_closing_rank,
                    std_closing_rank: st.std_closing_rank,
                    cv_ratio: st.cv_ratio,
                    trend_slope: st.trend_slope,
                    confidence_tier: st.confidence_tier,
                  }
                : row;
            });
          }
        }
      } catch (statsErr) {
        console.warn('Supabase program_cutoff_stats enrichment skipped:', statsErr);
      }

      return {
        rows: filterAndScoreJosaaCutoffs(enriched, params),
        source: 'supabase',
      };
    }
  }

  return { rows: [], source: 'unconfigured' };
}

export async function getCsabPredictions(params, { year = 2024, round = 2 } = {}) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive JEE Main CRL rank.');
  }

  const serverPayload = await tryServerPayload('/api/data/csab-predictions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...params, year, round }),
  });
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return {
      rows: filterAndScoreCsabCutoffs(serverPayload.data, params),
      source: 'database',
    };
  }

  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('csab_college_cutoffs')
      .select(
        'institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, id'
      )
      .eq('year', year)
      .eq('round_no', round)
      .eq('seat_type', params.category)
      .gte('closing_rank', Math.max(1, userRankInt - 1000));

    if (params.quota) query = query.eq('quota', params.quota);
    if (params.gender) query = query.eq('gender', params.gender);

    const { data, error } = await query.order('closing_rank', { ascending: true }).limit(200);
    if (!error && Array.isArray(data)) {
      return {
        rows: filterAndScoreCsabCutoffs(data, params),
        source: 'supabase',
      };
    }
  }

  return { rows: [], source: 'unconfigured' };
}

export async function getMentorsList() {
  const serverPayload = await tryServerPayload('/api/data/mentors');
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return { items: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('mentors')
      .select(
        'id, name, profile_image_path, branch, state, google_form_link_1_to_1, group_guidance_link, linkedin_url'
      )
      .eq('active', true)
      .order('sort_order', { ascending: true });
    if (!error && Array.isArray(data)) {
      return { items: data, configured: true };
    }
  }

  return { items: [], configured: false };
}

export async function getDocumentsList() {
  const serverPayload = await tryServerPayload('/api/data/documents');
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return { items: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('document')
      .select('id, title, description, link, category')
      .eq('category', 'JoSAA')
      .order('id', { ascending: true });
    if (!error && Array.isArray(data)) {
      return { items: data, configured: true };
    }
  }

  return { items: [], configured: false };
}

export async function getFaqArticles(language = 'en') {
  const serverPayload = await tryServerPayload(
    `/api/data/faqs?language=${encodeURIComponent(language)}`
  );
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return { items: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('content_pages')
      .select('title, slug, page_type, language')
      .eq('language', language)
      .or('page_type.eq.faq,page_type.eq.guide')
      .order('title', { ascending: true });
    if (!error && Array.isArray(data)) {
      return { items: data, configured: true };
    }
  }

  return { items: [], configured: false };
}

export async function getContentArticle(slug, language = 'en') {
  const serverPayload = await tryServerPayload(
    `/api/data/content/${encodeURIComponent(slug)}?language=${encodeURIComponent(language)}`
  );
  if (serverPayload) {
    return { data: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('content_pages')
      .select('title, content_markdown, language, page_type')
      .eq('slug', slug)
      .eq('language', language);
    if (data && data.length > 0) return { data: data[0], configured: true };

    if (language !== 'en') {
      const { data: enData } = await supabase
        .from('content_pages')
        .select('title, content_markdown, language, page_type')
        .eq('slug', slug)
        .eq('language', 'en');
      if (enData && enData.length > 0) return { data: enData[0], configured: true };
    }
    return { data: null, configured: true };
  }

  return { data: null, configured: false };
}

export async function getFixedTopicResponse(topicId, language = 'en') {
  const serverPayload = await tryServerPayload(
    `/api/data/fixed-responses?topic_id=${encodeURIComponent(topicId)}&language=${encodeURIComponent(language)}`
  );
  if (serverPayload?.data) {
    return serverPayload.data;
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('fixed_responses')
      .select('answer_text, related_content_slug')
      .eq('topic_id', topicId)
      .eq('language', language)
      .maybeSingle();
    if (!error && data) return data;

    if (language !== 'en') {
      const { data: enData } = await supabase
        .from('fixed_responses')
        .select('answer_text, related_content_slug')
        .eq('topic_id', topicId)
        .eq('language', 'en')
        .maybeSingle();
      if (enData) return enData;
    }
  }

  return null;
}

export async function getHowToUseContent(language = 'en') {
  const serverPayload = await tryServerPayload(
    `/api/data/how-to-use?language=${encodeURIComponent(language)}`
  );
  if (serverPayload) {
    return { data: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('how_to_use_page_translations')
      .select('language_code, title, content_markdown')
      .eq('language_code', language)
      .maybeSingle();
    if (data) return { data, configured: true };

    const { data: enData } = await supabase
      .from('how_to_use_page_translations')
      .select('language_code, title, content_markdown')
      .eq('language_code', 'en')
      .maybeSingle();
    return { data: enData || null, configured: true };
  }

  return { data: null, configured: false };
}

export async function getStaticPageContent(identifier, language = 'en') {
  const serverPayload = await tryServerPayload(
    `/api/data/static-page/${encodeURIComponent(identifier)}?language=${encodeURIComponent(language)}`
  );
  if (serverPayload) {
    return { data: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from('static_page_content')
      .select('page_identifier, language_code, title, content_markdown')
      .eq('page_identifier', identifier)
      .eq('language_code', language)
      .maybeSingle();
    if (data) return { data, configured: true };

    const { data: enData } = await supabase
      .from('static_page_content')
      .select('page_identifier, language_code, title, content_markdown')
      .eq('page_identifier', identifier)
      .eq('language_code', 'en')
      .maybeSingle();
    return { data: enData || null, configured: true };
  }

  return { data: null, configured: false };
}

export async function getPreferenceGuidesList() {
  const serverPayload = await tryServerPayload('/api/data/preference-guides');
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return { items: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('preference_guides')
      .select('id, slug, title, category, exam_type, summary, highlights, related_slug, sort_order')
      .eq('active', true)
      .order('sort_order', { ascending: true });
    if (!error && Array.isArray(data)) {
      return { items: data, configured: true };
    }
  }

  return { items: [], configured: false };
}

export async function getMerchandiseItems() {
  const serverPayload = await tryServerPayload('/api/data/merchandise');
  if (serverPayload && Array.isArray(serverPayload.data)) {
    return { items: serverPayload.data, configured: true };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('merchandise_items')
      .select('id, slug, name, category, price_inr, description, sizes, image_url, in_stock')
      .eq('in_stock', true)
      .order('sort_order', { ascending: true });
    if (!error && Array.isArray(data)) {
      return { items: data, configured: true };
    }
  }

  return { items: [], configured: false };
}

export async function submitMerchandisePreorder(studentEmail, items) {
  const res = await fetch('/api/data/merchandise/preorder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentEmail, items }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error || 'Could not submit pre-order.');
  }
  return json;
}

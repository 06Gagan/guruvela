// src/lib/dataService.js
// Unified data provider: tries Server PostgreSQL (/api/data/*) -> Supabase JS -> Curated 2024 JoSAA/CSAB reference fallback.
import { supabase, isSupabaseConfigured } from './supabase';
import {
  generateFallbackJosaaCutoffs,
  generateFallbackCsabCutoffs,
  FALLBACK_MENTORS,
  FALLBACK_DOCUMENTS,
  FALLBACK_FIXED_RESPONSES,
  FALLBACK_CONTENT_PAGES,
} from '../data/counselingData';
import {
  filterAndScoreJosaaCutoffs,
  filterAndScoreCsabCutoffs,
} from './predictionUtils';

async function tryServerJson(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    const json = await res.json();
    if (json && json.configured) {
      return json.data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getJosaaPredictions(params, { year = 2024, round = 6 } = {}) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive rank.');
  }

  // 1. Try server-side PostgreSQL if configured
  const serverRows = await tryServerJson('/api/data/predictions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...params, year, round }),
  });
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return {
      rows: filterAndScoreJosaaCutoffs(serverRows, params),
      source: 'database',
    };
  }

  // 2. Try client Supabase if configured
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('college_cutoffs')
        .select('institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, is_preparatory, id, exam_type')
        .eq('year', year)
        .eq('round_no', round)
        .eq('exam_type', params.examType)
        .eq('seat_type', params.category)
        .eq('is_preparatory', Boolean(params.isPreparatoryRank))
        .gte('closing_rank', Math.max(1, userRankInt - 500));

      if (params.state && params.quota === 'HS') {
        query = query.eq('state', params.state).eq('quota', 'HS');
      } else if (params.state && params.quota === 'OS') {
        query = query.neq('state', params.state).eq('quota', 'OS');
      } else if (params.quota) {
        query = query.eq('quota', params.quota);
      }

      if (params.gender) {
        query = query.eq('gender', params.gender);
      }

      const { data, error } = await query.order('closing_rank', { ascending: true }).limit(100);
      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          rows: filterAndScoreJosaaCutoffs(data, params),
          source: 'supabase',
        };
      }
    } catch (err) {
      console.warn('Supabase JoSAA query fallback triggered:', err);
    }
  }

  // 3. Curated 2024 JoSAA Round 6 reference dataset
  const fallbackRows = generateFallbackJosaaCutoffs(params);
  return {
    rows: filterAndScoreJosaaCutoffs(fallbackRows, params),
    source: 'reference',
  };
}

export async function getCsabPredictions(params, { year = 2024, round = 2 } = {}) {
  const userRankInt = parseInt(String(params.rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    throw new Error('Please enter a valid positive JEE Main CRL rank.');
  }

  // 1. Try server-side PostgreSQL
  const serverRows = await tryServerJson('/api/data/csab-predictions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...params, year, round }),
  });
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return {
      rows: filterAndScoreCsabCutoffs(serverRows, params),
      source: 'database',
    };
  }

  // 2. Try Supabase JS
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('csab_college_cutoffs')
        .select('institute_name, branch_name, quota, seat_type, gender, opening_rank, closing_rank, year, round_no, id')
        .eq('year', year)
        .eq('round_no', round)
        .eq('seat_type', params.category)
        .gte('closing_rank', Math.max(1, userRankInt - 1000));

      if (params.quota) query = query.eq('quota', params.quota);
      if (params.gender) query = query.eq('gender', params.gender);

      const { data, error } = await query.order('closing_rank', { ascending: true }).limit(100);
      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          rows: filterAndScoreCsabCutoffs(data, params),
          source: 'supabase',
        };
      }
    } catch (err) {
      console.warn('Supabase CSAB query fallback triggered:', err);
    }
  }

  // 3. Curated 2024 CSAB Special Round 2 reference dataset
  const fallbackRows = generateFallbackCsabCutoffs(params);
  return {
    rows: filterAndScoreCsabCutoffs(fallbackRows, params),
    source: 'reference',
  };
}

export async function getMentorsList() {
  const serverRows = await tryServerJson('/api/data/mentors');
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return serverRows;
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('mentors')
        .select('id, name, profile_image_path, branch, state, google_form_link_1_to_1, group_guidance_link, linkedin_url')
        .eq('active', true)
        .order('sort_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Supabase mentors fallback triggered:', err);
    }
  }

  return FALLBACK_MENTORS;
}

export async function getDocumentsList() {
  const serverRows = await tryServerJson('/api/data/documents');
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return serverRows;
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('document')
        .select('id, title, description, link')
        .eq('category', 'JoSAA')
        .order('title', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Supabase documents fallback triggered:', err);
    }
  }

  return FALLBACK_DOCUMENTS;
}

export async function getFaqArticles(language = 'en') {
  const serverRows = await tryServerJson(`/api/data/faqs?language=${encodeURIComponent(language)}`);
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return serverRows;
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('content_pages')
        .select('title, slug, page_type, language')
        .eq('language', language)
        .or('page_type.eq.faq,page_type.eq.guide')
        .order('title', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Supabase FAQs fallback triggered:', err);
    }
  }

  return FALLBACK_CONTENT_PAGES.map(({ title, slug, page_type }) => ({
    title,
    slug,
    page_type,
    language: 'en',
  }));
}

export async function getContentArticle(slug, language = 'en') {
  const serverDoc = await tryServerJson(
    `/api/data/content/${encodeURIComponent(slug)}?language=${encodeURIComponent(language)}`
  );
  if (serverDoc) return serverDoc;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from('content_pages')
        .select('title, content_markdown, language, page_type')
        .eq('slug', slug)
        .eq('language', language);
      if (data && data.length > 0) return data[0];

      if (language !== 'en') {
        const { data: enData } = await supabase
          .from('content_pages')
          .select('title, content_markdown, language, page_type')
          .eq('slug', slug)
          .eq('language', 'en');
        if (enData && enData.length > 0) return enData[0];
      }
    } catch (err) {
      console.warn('Supabase content fallback triggered:', err);
    }
  }

  return FALLBACK_CONTENT_PAGES.find((p) => p.slug === slug) || null;
}

export async function getFixedTopicResponse(topicId, language = 'en') {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('fixed_responses')
        .select('answer_text, related_content_slug')
        .eq('topic_id', topicId)
        .eq('language', language)
        .single();
      if (!error && data) return data;

      if (language !== 'en') {
        const { data: enData } = await supabase
          .from('fixed_responses')
          .select('answer_text, related_content_slug')
          .eq('topic_id', topicId)
          .eq('language', 'en')
          .single();
        if (enData) return enData;
      }
    } catch (err) {
      console.warn('Supabase fixed response fallback triggered:', err);
    }
  }

  const topicMap = FALLBACK_FIXED_RESPONSES[topicId];
  if (!topicMap) return null;
  return topicMap[language] || topicMap.en || null;
}

// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const isPlaceholderUrl =
  !rawUrl ||
  /your-project|your_project|example\.com|placeholder/i.test(rawUrl) ||
  !/^https?:\/\/.+\..+/i.test(rawUrl);

const isPlaceholderKey =
  !rawKey || /your-anon-key|your_anon_key|placeholder/i.test(rawKey);

export const isSupabaseConfigured = !isPlaceholderUrl && !isPlaceholderKey;

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawKey)
  : null;

import { createClient } from '@supabase/supabase-js';

const PLACEHOLDER_URLS = new Set([
  'https://mock-fitness.supabase.co',
  'https://your-project.supabase.co',
]);

const PLACEHOLDER_KEYS = new Set([
  'dummy_anon_key',
  'your-anon-key-here',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.dummy',
]);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || 'https://mock-fitness.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || 'dummy_anon_key';

export const isSupabaseConfigured = (): boolean => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return false;
  if (PLACEHOLDER_URLS.has(url) || PLACEHOLDER_KEYS.has(key)) return false;
  return url.startsWith('https://');
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

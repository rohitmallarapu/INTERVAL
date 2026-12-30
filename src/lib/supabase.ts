import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Public browser-side Supabase project config (protected by PostgreSQL Row Level Security).
// Never place a private sb_secret_ or service_role key here.
const PUBLIC_SUPABASE_URL = 'https://wncohchtaaxdmydqocjx.supabase.co';
const PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_WPPcAifAVjOlswm3eEzCGA_0-nKzYwj';

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const resolvedUrl = isValidHttpUrl(envUrl) ? envUrl : PUBLIC_SUPABASE_URL;
const resolvedKey =
  Boolean(envKey) && !envKey.startsWith('sb_secret_')
    ? envKey
    : PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = true;

export const supabase: SupabaseClient = createClient(resolvedUrl, resolvedKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const hasSecretKeyInClientEnv = rawKey.startsWith('sb_secret_');
export const hasInvalidSupabaseUrl = Boolean(rawUrl) && !isValidHttpUrl(rawUrl);

export const isSupabaseConfigured =
  Boolean(rawUrl) &&
  Boolean(rawKey) &&
  isValidHttpUrl(rawUrl) &&
  !hasSecretKeyInClientEnv;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

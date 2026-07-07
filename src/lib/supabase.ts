import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const isValidUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

// Fallback dummy credentials to prevent Next.js build-time errors when env files are unconfigured
const finalUrl = isValidUrl(supabaseUrl) ? supabaseUrl : 'https://dummy-project.supabase.co';
const finalKey = supabaseAnonKey || 'dummy-anon-key';

if (!isValidUrl(supabaseUrl) || !supabaseAnonKey) {
  console.warn('Warning: Supabase keys are unconfigured or invalid.');
}

export const supabase = createClient(finalUrl, finalKey);

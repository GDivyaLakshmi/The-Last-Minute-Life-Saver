import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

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
const finalKey = serviceRoleKey || 'dummy-service-role-key';

if (!isValidUrl(supabaseUrl) || !serviceRoleKey) {
  console.warn('Warning: Server-side Supabase keys are unconfigured or invalid.');
}

// Service role client bypasses RLS policies to perform cron updates
export const supabaseServer = createClient(finalUrl, finalKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

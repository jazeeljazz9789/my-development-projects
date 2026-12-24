import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns a server-only Supabase Admin client configured with SUPABASE_SERVICE_ROLE_KEY.
 * Throws explicitly if invoked from browser context or without valid server credentials.
 */
export function getSupabaseAdminClient(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('Security violation: supabaseAdmin must never be accessed from client code.');
  }

  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (
    !supabaseUrl ||
    !supabaseServiceKey ||
    supabaseUrl === 'https://mock-fitness.supabase.co' ||
    supabaseServiceKey === 'dummy_service_role_key' ||
    supabaseServiceKey === 'your-service-role-key-here'
  ) {
    throw new Error('Supabase server admin credentials are not configured.');
  }

  cachedAdminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedAdminClient;
}

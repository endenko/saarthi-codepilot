import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AppConfig } from '../config/env';

export function createSupabaseClient(config: AppConfig): SupabaseClient | null {
  if (!config.SUPABASE_URL || !config.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

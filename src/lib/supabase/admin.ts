import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfigIssue, looksPlaceholder } from "@/lib/supabase/env";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (getSupabaseConfigIssue() || !url || !serviceKey || looksPlaceholder(serviceKey)) return null;

  return createSupabaseClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

import "server-only";

import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabaseLoggingFetch } from "@/lib/supabase/logging-fetch";
import type { Database } from "@/types/supabase";

/**
 * Supabase client with service role key. Use only in server-side code (e.g. admin
 * create user). Bypasses RLS. Never expose this client to the browser.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for admin client"
    );
  }
  return createClient<Database>(url, serviceRoleKey, {
    auth: { persistSession: false },
    // Failed REST/Storage/Auth calls are recorded in `error_logs`.
    global: { fetch: supabaseLoggingFetch },
  });
}

/**
 * One admin client per RSC request. Loaders wrapped in React `cache()` key on
 * the client, so sibling Suspense sections must share this instance to dedupe.
 */
export const getRequestAdminClient = cache(createSupabaseAdminClient);

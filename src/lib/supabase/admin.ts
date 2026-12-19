import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "@/lib/supabase/env";
import { secretKeySchema } from "@/lib/validators/env";

/** Bypasses all user permissions. Only for server jobs such as cleanup. */
export function createAdminClient() {
  return createClient(
    getSupabaseEnv().NEXT_PUBLIC_SUPABASE_URL,
    secretKeySchema.parse(process.env.SUPABASE_SECRET_KEY),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

import "server-only";

import { redirect } from "next/navigation";

import { db } from "@/lib/db";
import { demoEmail } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/** The only trusted source of the current user's id. */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  // Demo visitors sign in anonymously, so they get a placeholder email.
  const isDemo = data?.claims.is_anonymous === true;
  const email = isDemo && id ? demoEmail(id) : data?.claims.email;
  if (!id || !email) redirect("/login");

  return { id, email, isDemo };
}

/** Creates the app's User row for a Supabase user, or updates its email. */
export async function syncUser({ id, email }: { id: string; email: string }) {
  await db.user.upsert({
    where: { id },
    create: { id, email },
    update: { email },
  });
}

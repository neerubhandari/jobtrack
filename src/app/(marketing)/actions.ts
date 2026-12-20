"use server";

import { redirect } from "next/navigation";

import { requireUser, syncUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { buildDemoApplications, buildDemoSkills } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";

/**
 * Fills a new demo account with sample data, then opens the dashboard.
 * Real accounts are sent to the dashboard untouched.
 */
export async function prepareDemo() {
  const user = await requireUser();

  if (user.isDemo) {
    await syncUser(user);
    const count = await db.jobApplication.count({ where: { userId: user.id } });
    if (count === 0) {
      await db.jobApplication.createMany({
        data: buildDemoApplications(user.id, new Date()),
      });
    }
    if ((await db.skill.count({ where: { userId: user.id } })) === 0) {
      await db.skill.createMany({
        data: buildDemoSkills(user.id, new Date()),
        skipDuplicates: true,
      });
    }
  }

  redirect("/dashboard");
}

/** Ends the demo session so the visitor can create a real account. */
export async function leaveDemo() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/signup");
}

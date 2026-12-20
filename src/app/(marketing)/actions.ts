"use server";

import { redirect } from "next/navigation";

import { requireUser, syncUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  buildDemoApplications,
  buildDemoMaterial,
  buildDemoQuestions,
  buildDemoSkills,
  buildDemoTopics,
} from "@/lib/demo";
import { addPath } from "@/lib/paths";
import { createClient } from "@/lib/supabase/server";
import { PATH_KINDS } from "@/lib/validators/path";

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
    if ((await db.topic.count({ where: { userId: user.id } })) === 0) {
      const skills = await db.skill.findMany({
        where: { userId: user.id },
        select: { id: true, nameKey: true },
      });
      await db.topic.createMany({
        data: buildDemoTopics(
          user.id,
          new Map(skills.map((skill) => [skill.nameKey, skill.id])),
          new Date(),
        ),
        skipDuplicates: true,
      });
    }
    if ((await db.note.count({ where: { userId: user.id } })) === 0) {
      const skills = await db.skill.findMany({
        where: { userId: user.id },
        select: { id: true, nameKey: true },
      });
      const material = buildDemoMaterial(
        user.id,
        new Map(skills.map((skill) => [skill.nameKey, skill.id])),
      );
      await db.note.createMany({ data: material.notes });
      await db.resource.createMany({ data: material.resources });
    }
    if ((await db.question.count({ where: { userId: user.id } })) === 0) {
      const skills = await db.skill.findMany({
        where: { userId: user.id },
        select: { id: true, nameKey: true },
      });
      await db.question.createMany({
        data: buildDemoQuestions(
          user.id,
          new Map(skills.map((skill) => [skill.nameKey, skill.id])),
        ),
      });
    }
    // After the samples, so their statuses are kept.
    if ((await db.careerPath.count({ where: { userId: user.id } })) === 0) {
      for (const kind of PATH_KINDS) await addPath(kind);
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

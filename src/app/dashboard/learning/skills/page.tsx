import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SkillLibrary } from "@/app/dashboard/learning/skills/skill-library";
import { StarterButtons } from "@/app/dashboard/learning/skills/starter-buttons";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/dashboard";
import { skillProgress } from "@/lib/progress";
import { listSkills } from "@/lib/skills";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Skills Library · JobTrack" };

export default function SkillsPage() {
  return (
    <main className="@container mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Skills Library</h1>
        <Link
          href="/dashboard/learning/skills/new"
          className={cn(buttonVariants())}
        >
          Add skill
        </Link>
      </div>
      <StarterButtons />
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Skills />
      </Suspense>
    </main>
  );
}

async function Skills() {
  const skills = await listSkills();

  return (
    <SkillLibrary
      // Only what the cards show is sent to the browser.
      skills={skills.map((skill) => ({
        id: skill.id,
        name: skill.name,
        category: skill.category,
        status: skill.status,
        level: skill.level,
        confidence: skill.confidence,
        description: skill.description,
        progress: skillProgress(skill.status, skill.topics),
        topicCount: skill.topics.length,
        lastStudied: formatDate(skill.lastStudiedAt),
      }))}
    />
  );
}

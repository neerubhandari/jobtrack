import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AboutMaterial } from "@/app/dashboard/learning/notes/about-material";
import { AboutQuestions } from "@/app/dashboard/learning/questions/about-questions";
import { Prerequisites } from "@/app/dashboard/learning/skills/[id]/prerequisites";
import { StarterTopicsButton } from "@/app/dashboard/learning/skills/[id]/starter-topics-button";
import { TopicList } from "@/app/dashboard/learning/topics/topic-list";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { listPrerequisites } from "@/lib/paths";
import { skillProgress } from "@/lib/progress";
import { listSkills } from "@/lib/skills";
import { SKILL_STATUS_STYLES } from "@/lib/skill-filters";
import { starterQuestions } from "@/lib/starter-questions";
import { starterTopics } from "@/lib/starter-topics";
import { toTopicRow } from "@/lib/topic-rows";
import { getSkillWithTopics } from "@/lib/topics";
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  SKILL_LEVEL_LABELS,
  SKILL_STATUS_LABELS,
} from "@/lib/validators/skill";

export const metadata: Metadata = { title: "Skill · JobTrack" };

type Props = PageProps<"/dashboard/learning/skills/[id]">;

export default function SkillPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <SkillDetail params={params} />
      </Suspense>
    </main>
  );
}

async function SkillDetail({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const skill = await getSkillWithTopics(id);
  if (!skill) notFound();

  const progress = skillProgress(skill.status, skill.topics);
  const now = new Date();
  const [skills, edges] = await Promise.all([
    listSkills(),
    listPrerequisites(),
  ]);
  const requiredIds = new Set(
    edges.filter((e) => e.skillId === skill.id).map((e) => e.prerequisiteId),
  );

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard/learning/skills"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Skills Library
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold break-words">{skill.name}</h1>
          <Badge className={SKILL_STATUS_STYLES[skill.status]}>
            {SKILL_STATUS_LABELS[skill.status]}
          </Badge>
          <Link
            href={`/dashboard/learning/skills/${skill.id}/edit`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Edit skill
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          {CATEGORY_LABELS[skill.category]} · {SKILL_LEVEL_LABELS[skill.level]}
        </p>
        {skill.description && <p className="text-sm">{skill.description}</p>}
        {skill.notes && (
          <p className="text-sm whitespace-pre-wrap">{skill.notes}</p>
        )}
        <Progress value={progress} aria-label={`${skill.name} progress`} />
        <p className="text-sm">{progress}% complete</p>
      </div>

      <Prerequisites
        skillId={skill.id}
        required={skills
          .filter((s) => requiredIds.has(s.id))
          .map((s) => ({ id: s.id, name: s.name }))}
        options={Object.fromEntries(
          skills
            .filter((s) => s.id !== skill.id && !requiredIds.has(s.id))
            .map((s) => [s.id, s.name]),
        )}
      />

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Topics</h2>
          <div className="flex flex-wrap items-center gap-2">
            {starterTopics(skill.name).length > 0 && (
              <StarterTopicsButton skillId={skill.id} />
            )}
            <Link
              href={`/dashboard/learning/skills/${skill.id}/topics/new`}
              className={cn(buttonVariants())}
            >
              Add topic
            </Link>
          </div>
        </div>
        {skill.topics.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            No topics yet. Break this skill into smaller things to learn.
          </p>
        ) : (
          <TopicList topics={skill.topics.map((t) => toTopicRow(t, now))} />
        )}
      </section>

      <AboutQuestions
        skillId={skill.id}
        starterSkillId={
          starterQuestions(skill.name).length > 0 ? skill.id : undefined
        }
      />

      <AboutMaterial skillId={skill.id} />
    </>
  );
}

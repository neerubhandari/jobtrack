import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { TopicForm } from "@/app/dashboard/learning/topics/topic-form";
import { getSkill } from "@/lib/skills";

export const metadata: Metadata = { title: "Add topic · JobTrack" };

type Props = PageProps<"/dashboard/learning/skills/[id]/topics/new">;

export default function NewTopicPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Add topic</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <NewForm params={params} />
      </Suspense>
    </main>
  );
}

async function NewForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const skill = await getSkill(id);
  if (!skill) notFound();

  return (
    <>
      <p className="text-sm text-muted-foreground">{skill.name}</p>
      <TopicForm
        target={{ skillId: skill.id }}
        cancelHref={`/dashboard/learning/skills/${skill.id}`}
      />
    </>
  );
}

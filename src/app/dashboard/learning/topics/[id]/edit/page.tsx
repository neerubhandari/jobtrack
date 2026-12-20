import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AboutMaterial } from "@/app/dashboard/learning/notes/about-material";
import { AboutQuestions } from "@/app/dashboard/learning/questions/about-questions";
import { TopicForm } from "@/app/dashboard/learning/topics/topic-form";
import { getTopic } from "@/lib/topics";

export const metadata: Metadata = { title: "Edit topic · JobTrack" };

type Props = PageProps<"/dashboard/learning/topics/[id]/edit">;

export default function EditTopicPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit topic</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const topic = await getTopic(id);
  if (!topic) notFound();
  const day = (date: Date | null) => date?.toISOString().slice(0, 10) ?? "";

  return (
    <>
      <p className="text-sm text-muted-foreground">{topic.skill.name}</p>
      <TopicForm
        // A fresh form for each record.
        key={topic.id}
        target={{ topicId: topic.id }}
        cancelHref={`/dashboard/learning/skills/${topic.skillId}`}
        initialValues={{
          name: topic.name,
          status: topic.status,
          confidence: topic.confidence?.toString() ?? "",
          description: topic.description ?? "",
          notes: topic.notes ?? "",
          exercises: topic.exercises ?? "",
          lastStudiedAt: day(topic.lastStudiedAt),
          nextReviewAt: day(topic.nextReviewAt),
        }}
      />
      <AboutQuestions topicId={topic.id} />
      <AboutMaterial topicId={topic.id} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { QuestionBrowser } from "@/app/dashboard/learning/questions/question-browser";
import { buttonVariants } from "@/components/ui/button";
import { toQuestionRow } from "@/lib/question-rows";
import { listQuestions } from "@/lib/questions";
import { listSkills } from "@/lib/skills";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Practice Questions · JobTrack" };

export default function QuestionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Practice Questions</h1>
        <Link
          href="/dashboard/learning/questions/new"
          className={cn(buttonVariants())}
        >
          Add question
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Questions />
      </Suspense>
    </main>
  );
}

async function Questions() {
  const [questions, skills] = await Promise.all([
    listQuestions(),
    listSkills(),
  ]);
  const rows = questions.map(toQuestionRow);
  const used = new Set(rows.map((row) => row.skillId));

  return (
    <QuestionBrowser
      questions={rows}
      // Only skills that have questions are worth filtering by.
      skills={Object.fromEntries(
        skills.filter((s) => used.has(s.id)).map((s) => [s.id, s.name]),
      )}
    />
  );
}

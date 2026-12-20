import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { removeQuestion } from "@/app/dashboard/learning/questions/actions";
import { DeleteButton } from "@/components/delete-button";
import { buttonVariants } from "@/components/ui/button";
import { toQuestionRow } from "@/lib/question-rows";
import { getQuestion } from "@/lib/questions";
import { cn } from "@/lib/utils";
import {
  DIFFICULTY_LABELS,
  PRACTICE_STATUS_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/validators/question";

export const metadata: Metadata = { title: "Question · JobTrack" };

type Props = PageProps<"/dashboard/learning/questions/[id]">;

export default function QuestionPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Link
        href="/dashboard/learning/questions"
        className="text-sm text-muted-foreground hover:underline"
      >
        ← Practice Questions
      </Link>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Question params={params} />
      </Suspense>
    </main>
  );
}

async function Question({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const record = await getQuestion(id);
  if (!record) notFound();
  const question = toQuestionRow(record);

  return (
    <article className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold break-words">{question.text}</h1>
      <p className="text-sm text-muted-foreground">
        {question.about ?? "General"} · {QUESTION_TYPE_LABELS[question.type]} ·{" "}
        {DIFFICULTY_LABELS[question.difficulty]} ·{" "}
        {PRACTICE_STATUS_LABELS[question.status]} · Confidence:{" "}
        {question.confidence ? `${question.confidence} of 5` : "not rated"}
        {question.reviewLater && " · Review later"}
      </p>
      <div className="flex gap-2">
        <Link
          href={`/dashboard/learning/questions/${question.id}/edit`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Edit
        </Link>
        <DeleteButton
          action={removeQuestion.bind(null, question.id)}
          title="Delete this question?"
          label="This question"
        />
      </div>
      <section>
        <h2 className="font-semibold">Your answer</h2>
        <p className="text-sm whitespace-pre-wrap">
          {question.answer ?? "Not written yet."}
        </p>
      </section>
      <details>
        <summary className="cursor-pointer font-semibold">
          Reference answer
        </summary>
        <p className="mt-2 text-sm whitespace-pre-wrap">
          {question.reference ?? "Not written yet."}
        </p>
      </details>
    </article>
  );
}

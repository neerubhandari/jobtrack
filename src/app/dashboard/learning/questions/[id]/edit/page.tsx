import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { QuestionForm } from "@/app/dashboard/learning/questions/question-form";
import { listLinkOptions } from "@/lib/links";
import { getQuestion } from "@/lib/questions";
import { linkValue } from "@/lib/validators/link";

export const metadata: Metadata = { title: "Edit question · JobTrack" };

type Props = PageProps<"/dashboard/learning/questions/[id]/edit">;

export default function EditQuestionPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit question</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const question = await getQuestion(id);
  if (!question) notFound();

  return (
    <QuestionForm
      // A fresh form for each record.
      key={question.id}
      id={question.id}
      links={await listLinkOptions()}
      initialValues={{
        text: question.text,
        link: linkValue(question),
        type: question.type,
        difficulty: question.difficulty,
        status: question.status,
        confidence: question.confidence?.toString() ?? "",
        answer: question.answer ?? "",
        reference: question.reference ?? "",
        reviewLater: question.reviewLater ? "on" : "",
      }}
    />
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";

import { QuestionForm } from "@/app/dashboard/learning/questions/question-form";
import { listLinkOptions } from "@/lib/links";

export const metadata: Metadata = { title: "Add question · JobTrack" };

type Props = PageProps<"/dashboard/learning/questions/new">;

export default function NewQuestionPage({ searchParams }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Add question</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <NewForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function NewForm({ searchParams }: Pick<Props, "searchParams">) {
  const { about } = await searchParams;
  const links = await listLinkOptions();
  // Only a choice the user really has is preselected.
  const link = typeof about === "string" && about in links ? about : "";

  return (
    <QuestionForm
      key={link}
      id={null}
      links={links}
      initialValues={{ link }}
    />
  );
}

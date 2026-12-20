import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { InterviewForm } from "@/app/dashboard/interviews/interview-form";
import { listApplications } from "@/lib/applications";
import { toInputValue } from "@/lib/interview-rows";
import { getInterview } from "@/lib/interviews";

export const metadata: Metadata = { title: "Edit interview · JobTrack" };

type Props = PageProps<"/dashboard/interviews/[id]/edit">;

export default function EditInterviewPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit interview</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const [interview, applications] = await Promise.all([
    getInterview(id),
    listApplications(),
  ]);
  if (!interview) notFound();

  return (
    <InterviewForm
      key={interview.id}
      id={interview.id}
      applications={Object.fromEntries(
        applications.map((a) => [a.id, `${a.company} · ${a.role}`]),
      )}
      initialValues={{
        applicationId: interview.applicationId,
        scheduledAt: toInputValue(interview.scheduledAt),
        type: interview.type,
        status: interview.status,
        outcome: interview.outcome,
        notes: interview.notes ?? "",
        feedback: interview.feedback ?? "",
      }}
    />
  );
}

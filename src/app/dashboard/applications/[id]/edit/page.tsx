import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApplicationForm } from "@/app/dashboard/applications/application-form";
import { getApplication } from "@/lib/applications";

export const metadata: Metadata = { title: "Edit application · JobTrack" };

type Props = PageProps<"/dashboard/applications/[id]/edit">;

export default function EditApplicationPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit application</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();

  return (
    <ApplicationForm
      // A fresh form for each record.
      key={application.id}
      id={application.id}
      initialValues={{
        company: application.company,
        role: application.role,
        status: application.status,
        notes: application.notes ?? "",
        jobUrl: application.jobUrl ?? "",
        appliedAt: application.appliedAt?.toISOString().slice(0, 10) ?? "",
      }}
    />
  );
}

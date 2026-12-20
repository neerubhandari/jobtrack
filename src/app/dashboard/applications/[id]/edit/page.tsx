import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApplicationForm } from "@/app/dashboard/applications/application-form";
import { getApplication } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { formatWhen } from "@/lib/interview-rows";
import { listApplicationInterviews } from "@/lib/interviews";
import {
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/lib/validators/interview";

export const metadata: Metadata = { title: "Edit application · JobTrack" };

type Props = PageProps<"/dashboard/applications/[id]/edit">;

export default function EditApplicationPage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit application</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
      <Suspense fallback={null}>
        <ApplicationInterviews params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const application = await getApplication(id);
  if (!application) notFound();
  const { isDemo } = await requireUser();

  return (
    <ApplicationForm
      // A fresh form for each record.
      key={application.id}
      id={application.id}
      canUpload={!isDemo}
      resumeName={application.resume?.fileName}
      initialValues={{
        company: application.company,
        role: application.role,
        location: application.location ?? "",
        jobType: application.jobType ?? "",
        salary: application.salary ?? "",
        contactPerson: application.contactPerson ?? "",
        recruiterEmail: application.recruiterEmail ?? "",
        recruiterPhone: application.recruiterPhone ?? "",
        followUpAt: application.followUpAt?.toISOString().slice(0, 10) ?? "",
        jobDescription: application.jobDescription ?? "",
        status: application.status,
        notes: application.notes ?? "",
        jobUrl: application.jobUrl ?? "",
        appliedAt: application.appliedAt?.toISOString().slice(0, 10) ?? "",
      }}
    />
  );
}

async function ApplicationInterviews({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const interviews = await listApplicationInterviews(id);

  return (
    <section className="flex flex-col gap-2 border-t pt-4">
      <h2 className="font-semibold">Interviews</h2>
      {interviews.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No interviews scheduled for this application.
        </p>
      )}
      <ul aria-label="Interviews for this application" className="flex flex-col gap-1">
        {interviews.map((interview) => (
          <li key={interview.id} className="text-sm">
            <Link
              href={`/dashboard/interviews/${interview.id}`}
              className="hover:underline"
            >
              {INTERVIEW_TYPE_LABELS[interview.type]} ·{" "}
              {formatWhen(interview.scheduledAt)} ·{" "}
              {INTERVIEW_STATUS_LABELS[interview.status]}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={`/dashboard/interviews/new?application=${id}`}
        className="text-sm underline"
      >
        Schedule an interview
      </Link>
    </section>
  );
}

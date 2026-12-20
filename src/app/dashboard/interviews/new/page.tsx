import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { InterviewForm } from "@/app/dashboard/interviews/interview-form";
import { listApplications } from "@/lib/applications";

export const metadata: Metadata = { title: "Schedule interview · JobTrack" };

type Props = PageProps<"/dashboard/interviews/new">;

export default function NewInterviewPage({ searchParams }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Schedule interview</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <NewForm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function NewForm({ searchParams }: Pick<Props, "searchParams">) {
  const { application } = await searchParams;
  const applications = await listApplications();
  if (applications.length === 0) {
    return (
      <p className="text-sm">
        Add a job application first, then schedule its interview.{" "}
        <Link href="/dashboard/applications/new" className="underline">
          Add application
        </Link>
      </p>
    );
  }
  const options = Object.fromEntries(
    applications.map((a) => [a.id, `${a.company} · ${a.role}`]),
  );
  // Only an application the user really has is preselected.
  const applicationId =
    typeof application === "string" && application in options ? application : "";

  return (
    <InterviewForm
      key={applicationId}
      id={null}
      applications={options}
      initialValues={{ applicationId }}
    />
  );
}

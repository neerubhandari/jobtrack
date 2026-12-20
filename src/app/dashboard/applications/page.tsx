import type { Metadata } from "next";
import { Suspense } from "react";

import { FollowUps } from "@/app/dashboard/applications/follow-ups";
import { ApplicationTable } from "@/app/dashboard/applications/application-table";
import { Pipeline } from "@/app/dashboard/pipeline";
import { listApplications } from "@/lib/applications";
import { appliedAgo, formatDate } from "@/lib/dashboard";

export const metadata: Metadata = { title: "Job applications · JobTrack" };

export default function ApplicationsPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Job applications</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Applications />
      </Suspense>
    </main>
  );
}

async function Applications() {
  const applications = await listApplications();
  const now = new Date();

  return (
    <>
      <FollowUps applications={applications} now={now} />
      <Pipeline
        applications={applications.map((a) => ({
          id: a.id,
          company: a.company,
          role: a.role,
          status: a.status,
          location: a.location,
          salary: a.salary,
          applied: appliedAgo(a.appliedAt, now),
        }))}
      />
      <ApplicationTable
        // Only what the table shows is sent to the browser.
        rows={applications.map((a) => ({
          id: a.id,
          company: a.company,
          role: a.role,
          status: a.status,
          location: a.location,
          salary: a.salary,
          resume: a.resume?.fileName ?? null,
          jobUrl: a.jobUrl,
          applied: formatDate(a.appliedAt),
          updated: formatDate(a.updatedAt),
        }))}
      />
    </>
  );
}

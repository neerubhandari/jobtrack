import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatWhen,
  prepProgress,
  splitInterviews,
} from "@/lib/interview-rows";
import { listInterviews } from "@/lib/interviews";
import { cn } from "@/lib/utils";
import {
  INTERVIEW_OUTCOME_LABELS,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/lib/validators/interview";

export const metadata: Metadata = { title: "Interview Preparation · JobTrack" };

export default function InterviewsPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Interview Preparation</h1>
        <Link
          href="/dashboard/interviews/new"
          className={cn(buttonVariants())}
        >
          Schedule interview
        </Link>
      </div>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <Interviews />
      </Suspense>
    </main>
  );
}

type Listed = Awaited<ReturnType<typeof listInterviews>>[number];

function InterviewList({ label, items }: { label: string; items: Listed[] }) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {items.map((interview) => {
        const progress = prepProgress(
          interview.checklist,
          interview.questions.map((q) => q.question),
        );
        return (
          <li key={interview.id}>
            <Link
              href={`/dashboard/interviews/${interview.id}`}
              className="flex flex-col gap-2 rounded-lg border bg-card p-4 hover:bg-accent"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">
                  {interview.application.company} ·{" "}
                  {interview.application.role}
                </span>
                <span className="text-sm text-muted-foreground">
                  {formatWhen(interview.scheduledAt)}
                </span>
              </span>
              <span className="text-sm text-muted-foreground">
                {INTERVIEW_TYPE_LABELS[interview.type]} ·{" "}
                {INTERVIEW_STATUS_LABELS[interview.status]}
                {interview.status === "COMPLETED" &&
                  ` · ${INTERVIEW_OUTCOME_LABELS[interview.outcome]}`}
              </span>
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                <Progress
                  value={progress}
                  aria-label={`Preparation ${progress}%`}
                  className="max-w-48"
                />
                Prepared {progress}%
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

async function Interviews() {
  const interviews = await listInterviews();
  const { upcoming, past } = splitInterviews(interviews, new Date());

  if (interviews.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No interviews yet. Schedule one for an application to start preparing.
      </p>
    );
  }
  return (
    <>
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Upcoming</h2>
        {upcoming.length > 0 ? (
          <InterviewList label="Upcoming interviews" items={upcoming} />
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing scheduled.
          </p>
        )}
      </section>
      {past.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">Past</h2>
          <InterviewList label="Past interviews" items={past} />
        </section>
      )}
    </>
  );
}

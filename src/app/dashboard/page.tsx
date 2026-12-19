import { BriefcaseBusiness, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { logout } from "@/app/(auth)/actions";
import { leaveDemo } from "@/app/(marketing)/actions";
import { ApplicationTable } from "@/app/dashboard/applications/application-table";
import { Pipeline } from "@/app/dashboard/pipeline";
import { StatCards } from "@/app/dashboard/stat-cards";
import { Button, buttonVariants } from "@/components/ui/button";
import { listApplications } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { appliedAgo, formatDate } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard · JobTrack" };

export default function DashboardPage() {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <Link href="/" className="flex items-center gap-3 rounded-lg">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <BriefcaseBusiness aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h1 className="font-semibold">JobTrack</h1>
              <p className="text-xs text-muted-foreground">
                Your job search at a glance
              </p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Suspense fallback={null}>
              <Account />
            </Suspense>
            <Link
              href="/dashboard/applications/new"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              <Plus aria-hidden="true" />
              Add application
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
        <Suspense fallback={null}>
          <DemoBanner />
        </Suspense>
        <Suspense fallback={<p className="text-sm">Loading…</p>}>
          <Overview />
        </Suspense>
      </main>
    </>
  );
}

async function Account() {
  const user = await requireUser();

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {user.isDemo ? "Demo account" : `Signed in as ${user.email}`}
      </p>
      {/* Demo visitors leave with "Sign up" in the banner instead. */}
      {!user.isDemo && (
        <form action={logout}>
          <Button type="submit" variant="outline" size="lg">
            Log out
          </Button>
        </form>
      )}
    </>
  );
}

async function DemoBanner() {
  const { isDemo } = await requireUser();
  if (!isDemo) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
      <p className="text-sm">
        You are trying the demo with sample data. It is deleted after about a
        day.
      </p>
      <form action={leaveDemo}>
        <Button type="submit">Sign up</Button>
      </form>
    </div>
  );
}

async function Overview() {
  const applications = await listApplications();
  const now = new Date();

  return (
    <>
      <StatCards applications={applications} />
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

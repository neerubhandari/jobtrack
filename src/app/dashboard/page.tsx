import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StatCards } from "@/app/dashboard/stat-cards";
import { buttonVariants } from "@/components/ui/button";
import { listApplications } from "@/lib/applications";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard · JobTrack" };

export default function DashboardPage() {
  return (
    <main className="@container mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Your job search at a glance
        </p>
      </div>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Overview />
      </Suspense>
      <Link
        href="/dashboard/applications"
        className={cn(buttonVariants({ variant: "outline" }), "self-start")}
      >
        View board and list
      </Link>
    </main>
  );
}

async function Overview() {
  const applications = await listApplications();
  return <StatCards applications={applications} />;
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { logout } from "@/app/(auth)/actions";
import { ApplicationTable } from "@/app/dashboard/applications/application-table";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard · JobTrack" };

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Account />
      </Suspense>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-medium">Applications</h2>
        <Link href="/dashboard/applications/new" className={buttonVariants()}>
          Add application
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <ApplicationTable />
      </Suspense>
    </main>
  );
}

async function Account() {
  const user = await requireUser();

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm">Signed in as {user.email}</p>
      <form action={logout}>
        <Button type="submit" variant="outline">
          Log out
        </Button>
      </form>
    </div>
  );
}

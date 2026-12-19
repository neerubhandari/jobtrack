import type { Metadata } from "next";
import { Suspense } from "react";

import { ApplicationForm } from "@/app/dashboard/applications/application-form";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Add application · JobTrack" };

export default function NewApplicationPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Add application</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <NewForm />
      </Suspense>
    </main>
  );
}

async function NewForm() {
  const { isDemo } = await requireUser();
  return <ApplicationForm id={null} canUpload={!isDemo} />;
}

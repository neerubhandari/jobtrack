import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { MaterialBrowser } from "@/app/dashboard/learning/notes/material-browser";
import { buttonVariants } from "@/components/ui/button";
import { toNoteRow, toResourceRow } from "@/lib/material-rows";
import { listStudyMaterial } from "@/lib/notes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notes & Resources · JobTrack" };

export default function NotesPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notes &amp; Resources</h1>
        <div className="flex gap-2">
          <Link
            href="/dashboard/learning/notes/new"
            className={cn(buttonVariants())}
          >
            Add note
          </Link>
          <Link
            href="/dashboard/learning/notes/resources/new"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Add link
          </Link>
        </div>
      </div>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Material />
      </Suspense>
    </main>
  );
}

async function Material() {
  const { notes, resources } = await listStudyMaterial();
  return (
    <MaterialBrowser
      notes={notes.map(toNoteRow)}
      resources={resources.map(toResourceRow)}
    />
  );
}

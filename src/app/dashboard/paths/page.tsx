import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AddPathButtons } from "@/app/dashboard/paths/path-buttons";
import { PathSummary } from "@/app/dashboard/paths/path-summary";
import { Card, CardContent } from "@/components/ui/card";
import { listPaths } from "@/lib/paths";
import { toPathView } from "@/lib/path-view";
import { PATH_KINDS } from "@/lib/validators/path";

export const metadata: Metadata = { title: "Career Paths · JobTrack" };

export default function PathsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Career Paths</h1>
        <p className="text-sm text-muted-foreground">
          Roadmaps built from your skills. Progress comes from your own ratings.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Paths />
      </Suspense>
    </main>
  );
}

async function Paths() {
  const paths = (await listPaths()).map(toPathView);
  const missing = PATH_KINDS.filter(
    (kind) => !paths.some((path) => path.kind === kind),
  );

  return (
    <>
      <AddPathButtons kinds={missing} />
      {paths.map((path) => (
        <Card key={path.id}>
          <CardContent className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">
              <Link
                href={`/dashboard/paths/${path.id}`}
                className="hover:underline"
              >
                {path.name}
              </Link>
            </h2>
            <PathSummary path={path} />
          </CardContent>
        </Card>
      ))}
    </>
  );
}

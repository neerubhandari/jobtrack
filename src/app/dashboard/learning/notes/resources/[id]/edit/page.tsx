import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ResourceForm } from "@/app/dashboard/learning/notes/material-forms";
import { getResource, listLinkOptions } from "@/lib/notes";

export const metadata: Metadata = { title: "Edit link · JobTrack" };

type Props = PageProps<"/dashboard/learning/notes/resources/[id]/edit">;

export default function EditResourcePage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit link</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const resource = await getResource(id);
  if (!resource) notFound();

  return (
    <ResourceForm
      key={resource.id}
      id={resource.id}
      links={await listLinkOptions()}
      initialValues={{
        title: resource.title,
        url: resource.url,
        kind: resource.kind,
        link: resource.topicId
          ? `topic:${resource.topicId}`
          : resource.skillId
            ? `skill:${resource.skillId}`
            : "",
      }}
    />
  );
}

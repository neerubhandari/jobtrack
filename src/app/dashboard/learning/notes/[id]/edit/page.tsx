import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { NoteForm } from "@/app/dashboard/learning/notes/material-forms";
import { getNote, listLinkOptions } from "@/lib/notes";

export const metadata: Metadata = { title: "Edit note · JobTrack" };

type Props = PageProps<"/dashboard/learning/notes/[id]/edit">;

export default function EditNotePage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Edit note</h1>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditForm({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const note = await getNote(id);
  if (!note) notFound();

  return (
    <NoteForm
      // A fresh form for each record.
      key={note.id}
      id={note.id}
      links={await listLinkOptions()}
      initialValues={{
        title: note.title,
        body: note.body,
        tags: note.tags.join(", "),
        link: note.topicId
          ? `topic:${note.topicId}`
          : note.skillId
            ? `skill:${note.skillId}`
            : "",
      }}
    />
  );
}

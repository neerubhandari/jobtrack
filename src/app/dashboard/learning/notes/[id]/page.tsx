import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { removeNote } from "@/app/dashboard/learning/notes/actions";
import { Markdown } from "@/app/dashboard/learning/notes/markdown";
import { DeleteButton } from "@/components/delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { toNoteRow } from "@/lib/material-rows";
import { getNote } from "@/lib/notes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Note · JobTrack" };

type Props = PageProps<"/dashboard/learning/notes/[id]">;

export default function NotePage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <Link
        href="/dashboard/learning/notes"
        className="text-sm text-muted-foreground hover:underline"
      >
        ← Notes &amp; Resources
      </Link>
      <Suspense fallback={<p className="text-sm">Loading…</p>}>
        <Note params={params} />
      </Suspense>
    </main>
  );
}

async function Note({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const note = await getNote(id);
  if (!note) notFound();
  const row = toNoteRow(note);

  return (
    <article className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold break-words">{note.title}</h1>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/learning/notes/${note.id}/edit`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Edit
          </Link>
          <DeleteButton
            action={removeNote.bind(null, note.id)}
            title="Delete this note?"
            label={note.title}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>
          {row.about ?? "General"} · Updated {row.updated}
        </span>
        {note.tags.map((tag) => (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        ))}
      </div>
      {note.body ? (
        <Markdown>{note.body}</Markdown>
      ) : (
        <p className="text-sm text-muted-foreground">This note is empty.</p>
      )}
    </article>
  );
}

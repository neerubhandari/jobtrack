import Link from "next/link";

import {
  NoteList,
  ResourceList,
} from "@/app/dashboard/learning/notes/material-lists";
import { buttonVariants } from "@/components/ui/button";
import { toNoteRow, toResourceRow } from "@/lib/material-rows";
import { listStudyMaterial } from "@/lib/notes";
import { cn } from "@/lib/utils";

/** The notes and links for one skill or topic. */
export async function AboutMaterial({
  skillId,
  topicId,
}: {
  skillId?: string;
  topicId?: string;
}) {
  const { notes, resources } = await listStudyMaterial(
    topicId ? { topicId } : { skillId },
  );
  const about = topicId ? `topic:${topicId}` : `skill:${skillId}`;
  const add = cn(buttonVariants({ variant: "outline", size: "sm" }));

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Notes and links</h2>
        <div className="flex gap-2">
          <Link
            href={`/dashboard/learning/notes/new?about=${about}`}
            className={add}
          >
            Add note
          </Link>
          <Link
            href={`/dashboard/learning/notes/resources/new?about=${about}`}
            className={add}
          >
            Add link
          </Link>
        </div>
      </div>
      {notes.length + resources.length === 0 && (
        <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
      )}
      {notes.length > 0 && <NoteList notes={notes.map(toNoteRow)} />}
      {resources.length > 0 && (
        <ResourceList resources={resources.map(toResourceRow)} />
      )}
    </section>
  );
}

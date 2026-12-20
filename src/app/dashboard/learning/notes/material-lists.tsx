"use client";

import Link from "next/link";

import { removeResource } from "@/app/dashboard/learning/notes/actions";
import { DeleteButton } from "@/components/delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { NoteRow, ResourceRow } from "@/lib/material-rows";
import { cn } from "@/lib/utils";
import { RESOURCE_KIND_LABELS } from "@/lib/validators/note";

const card =
  "flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3";

export function NoteList({ notes }: { notes: NoteRow[] }) {
  return (
    <ul aria-label="Notes" className="flex flex-col gap-2">
      {notes.map((note) => (
        <li key={note.id} className={card}>
          <div className="min-w-0">
            <Link
              href={`/dashboard/learning/notes/${note.id}`}
              className="font-medium break-words hover:underline"
            >
              {note.title}
            </Link>
            <p className="text-xs text-muted-foreground">
              {note.about ?? "General"} · Updated {note.updated}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {note.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ResourceList({ resources }: { resources: ResourceRow[] }) {
  return (
    <ul aria-label="Resources" className="flex flex-col gap-2">
      {resources.map((resource) => (
        <li key={resource.id} className={card}>
          <div className="min-w-0">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium break-words underline"
            >
              {resource.title}
            </a>
            <p className="text-xs text-muted-foreground">
              {RESOURCE_KIND_LABELS[resource.kind]} ·{" "}
              {resource.about ?? "General"}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/dashboard/learning/notes/resources/${resource.id}/edit`}
              aria-label={`Edit ${resource.title}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Edit
            </Link>
            <DeleteButton
              action={removeResource.bind(null, resource.id)}
              title="Delete this link?"
              label={resource.title}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

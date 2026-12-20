"use client";

import { useState } from "react";

import {
  NoteList,
  ResourceList,
} from "@/app/dashboard/learning/notes/material-lists";
import { Input } from "@/components/ui/input";
import {
  searchMaterial,
  type NoteRow,
  type ResourceRow,
} from "@/lib/material-rows";

const empty =
  "rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground";

export function MaterialBrowser({
  notes,
  resources,
}: {
  notes: NoteRow[];
  resources: ResourceRow[];
}) {
  const [query, setQuery] = useState("");
  const shownNotes = searchMaterial(notes, query);
  const shownResources = searchMaterial(resources, query);

  return (
    <div className="flex flex-col gap-6">
      <Input
        type="search"
        aria-label="Search notes and links"
        placeholder="Search title, tag, skill or text…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full sm:w-80"
      />
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Notes</h2>
        {shownNotes.length ? (
          <NoteList notes={shownNotes} />
        ) : (
          <p className={empty}>
            {notes.length ? "No notes match." : "No notes yet."}
          </p>
        )}
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">Links</h2>
        {shownResources.length ? (
          <ResourceList resources={shownResources} />
        ) : (
          <p className={empty}>
            {resources.length ? "No links match." : "No links yet."}
          </p>
        )}
      </section>
    </div>
  );
}

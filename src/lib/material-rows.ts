import { formatDate } from "@/lib/dashboard";
import type { ResourceKindValue } from "@/lib/validators/note";

type About = {
  skill: { name: string } | null;
  topic: { name: string } | null;
};

const describe = ({ skill, topic }: About) =>
  [skill?.name, topic?.name].filter(Boolean).join(" › ") || null;

/** Only what the lists show is sent to the browser. */
export const toNoteRow = (
  note: About & {
    id: string;
    title: string;
    body: string;
    tags: string[];
    updatedAt: Date;
  },
) => ({
  id: note.id,
  title: note.title,
  tags: note.tags,
  about: describe(note),
  updated: formatDate(note.updatedAt),
  // For searching.
  text: note.body,
});

export const toResourceRow = (
  resource: About & {
    id: string;
    title: string;
    url: string;
    kind: ResourceKindValue;
  },
) => ({
  id: resource.id,
  title: resource.title,
  url: resource.url,
  kind: resource.kind,
  about: describe(resource),
});

export type NoteRow = ReturnType<typeof toNoteRow>;
export type ResourceRow = ReturnType<typeof toResourceRow>;

/** Matches the title, what it is about, tags, address or note text. */
export function searchMaterial<
  T extends {
    title: string;
    about: string | null;
    tags?: string[];
    text?: string;
    url?: string;
  },
>(items: T[], query: string) {
  const needle = query.trim().toLowerCase();
  return items.filter((item) =>
    [item.title, item.about, item.tags?.join(" "), item.text, item.url]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
}

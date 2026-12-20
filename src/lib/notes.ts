import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { resolveLink } from "@/lib/links";
import {
  MAX_NOTES,
  MAX_RESOURCES,
  noteIdSchema,
  type NoteInput,
  type ResourceInput,
} from "@/lib/validators/note";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export type SaveResult =
  | { result: "saved"; id: string }
  | { result: "full" | "missing" };

const about = {
  skill: { select: { id: true, name: true } },
  topic: { select: { id: true, name: true } },
} as const;

/** Notes and links, optionally only those about one skill or topic. */
export async function listStudyMaterial(
  filter: { skillId?: string; topicId?: string } = {},
) {
  const { id: userId } = await requireUser();
  const where = { ...filter, userId };
  const [notes, resources] = await Promise.all([
    db.note.findMany({ where, include: about, orderBy: { updatedAt: "desc" } }),
    db.resource.findMany({
      where,
      include: about,
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return { notes, resources };
}

export async function getNote(id: string) {
  const { id: userId } = await requireUser();
  if (!noteIdSchema.safeParse(id).success) return null;
  return db.note.findFirst({ where: { id, userId }, include: about });
}

export async function getResource(id: string) {
  const { id: userId } = await requireUser();
  if (!noteIdSchema.safeParse(id).success) return null;
  return db.resource.findFirst({ where: { id, userId } });
}

/** Creates a note, or updates the one with this id. */
export async function saveNote(
  id: string | null,
  { link, ...data }: NoteInput,
): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  const ids = await resolveLink(userId, link);
  if (!ids) return { result: "missing" };

  if (id === null) {
    if ((await db.note.count({ where: { userId } })) >= MAX_NOTES) {
      return { result: "full" };
    }
    const note = await db.note.create({ data: { ...data, ...ids, userId } });
    await logActivity(userId, "NOTE_ADDED", `Added note: ${data.title}`, note.id);
    return { result: "saved", id: note.id };
  }
  if (!noteIdSchema.safeParse(id).success) return { result: "missing" };
  const { count } = await db.note.updateMany({
    where: { id, userId },
    data: { ...data, ...ids },
  });
  return count > 0 ? { result: "saved", id } : { result: "missing" };
}

/** Creates a link, or updates the one with this id. */
export async function saveResource(
  id: string | null,
  { link, ...data }: ResourceInput,
): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  const ids = await resolveLink(userId, link);
  if (!ids) return { result: "missing" };

  if (id === null) {
    if ((await db.resource.count({ where: { userId } })) >= MAX_RESOURCES) {
      return { result: "full" };
    }
    const made = await db.resource.create({
      data: { ...data, ...ids, userId },
    });
    return { result: "saved", id: made.id };
  }
  if (!noteIdSchema.safeParse(id).success) return { result: "missing" };
  const { count } = await db.resource.updateMany({
    where: { id, userId },
    data: { ...data, ...ids },
  });
  return count > 0 ? { result: "saved", id } : { result: "missing" };
}

export async function deleteNote(id: string) {
  const { id: userId } = await requireUser();
  if (!noteIdSchema.safeParse(id).success) return;
  await db.note.deleteMany({ where: { id, userId } });
}

export async function deleteResource(id: string) {
  const { id: userId } = await requireUser();
  if (!noteIdSchema.safeParse(id).success) return;
  await db.resource.deleteMany({ where: { id, userId } });
}

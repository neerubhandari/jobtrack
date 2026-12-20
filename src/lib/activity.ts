import "server-only";

import type { ActivityKind } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

// Every query here is scoped to the user. Callers pass the id they already
// checked, never one from the client.

/** Older events are dropped past this, so the log cannot grow without limit. */
export const MAX_ACTIVITY = 500;
const MAX_SUMMARY = 300;

/** Cuts text to fit the summary column, with an ellipsis. */
export const clip = (text: string, max = MAX_SUMMARY) =>
  text.length <= max ? text : `${text.slice(0, max - 1)}…`;

/**
 * Records something the user did. Never throws: a failed log must not fail
 * the action that was already saved.
 */
export async function logActivity(
  userId: string,
  kind: ActivityKind,
  summary: string,
  entityId?: string,
) {
  try {
    await db.activityEvent.create({
      data: { userId, kind, summary: clip(summary), entityId },
    });
    const over =
      (await db.activityEvent.count({ where: { userId } })) - MAX_ACTIVITY;
    if (over > 0) {
      const oldest = await db.activityEvent.findMany({
        where: { userId },
        orderBy: { createdAt: "asc" },
        take: over,
        select: { id: true },
      });
      await db.activityEvent.deleteMany({
        where: { userId, id: { in: oldest.map((event) => event.id) } },
      });
    }
  } catch (error) {
    console.error("Could not log activity", error);
  }
}

/** The user's latest events, newest first. */
export async function listRecentActivity(limit = 20) {
  const { id: userId } = await requireUser();
  return db.activityEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: Math.min(Math.max(1, Math.floor(limit)), 100),
  });
}

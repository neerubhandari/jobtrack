import "server-only";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  applicationIdSchema,
  type ApplicationInput,
  type ApplicationStatusValue,
} from "@/lib/validators/application";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export async function listApplications() {
  const { id: userId } = await requireUser();
  return db.jobApplication.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getApplication(id: string) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return null;
  return db.jobApplication.findFirst({ where: { id, userId } });
}

export async function createApplication(data: ApplicationInput) {
  const { id: userId } = await requireUser();
  await db.jobApplication.create({ data: { ...data, userId } });
}

/** Returns false when the user has no application with this id. */
export async function updateApplication(id: string, data: ApplicationInput) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return false;
  const { count } = await db.jobApplication.updateMany({
    where: { id, userId },
    data,
  });
  return count > 0;
}

/**
 * Changes only the status, as when a card is dragged on the board. A job that
 * leaves "Saved" without an applied date gets today's.
 * Returns false when the user has no application with this id.
 */
export async function moveApplication(
  id: string,
  status: ApplicationStatusValue,
) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return false;
  const current = await db.jobApplication.findFirst({
    where: { id, userId },
  });
  if (!current) return false;

  const firstApplied =
    current.status === "SAVED" && status !== "SAVED" && !current.appliedAt;
  const { count } = await db.jobApplication.updateMany({
    where: { id, userId },
    data: {
      status,
      // Stored as midnight UTC, like dates entered in the form.
      ...(firstApplied && {
        appliedAt: new Date(new Date().toISOString().slice(0, 10)),
      }),
    },
  });
  return count > 0;
}

export async function deleteApplication(id: string) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return false;
  const { count } = await db.jobApplication.deleteMany({
    where: { id, userId },
  });
  return count > 0;
}

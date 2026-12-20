import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import {
  applicationIdSchema,
  STATUS_LABELS,
  type ApplicationInput,
  type ApplicationStatusValue,
} from "@/lib/validators/application";
import type { ResumeInput } from "@/lib/validators/resume";

// The file name only. Contents are read by getResume when downloading.
const withResumeName = { resume: { select: { fileName: true } } } as const;

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export async function listApplications() {
  const { id: userId } = await requireUser();
  return db.jobApplication.findMany({
    where: { userId },
    include: withResumeName,
    // Can be long, and no list shows it.
    omit: { jobDescription: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getApplication(id: string) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return null;
  return db.jobApplication.findFirst({
    where: { id, userId },
    include: withResumeName,
  });
}

// Prisma wants bytes backed by a plain ArrayBuffer.
const toRow = ({ fileName, data }: ResumeInput) => ({
  fileName,
  data: new Uint8Array(data),
});

export async function createApplication(
  data: ApplicationInput,
  resume?: ResumeInput,
) {
  const { id: userId } = await requireUser();
  const made = await db.jobApplication.create({
    data: {
      ...data,
      userId,
      ...(resume && { resume: { create: toRow(resume) } }),
    },
  });
  await logActivity(
    userId,
    "APPLICATION_ADDED",
    `Added ${data.company} · ${data.role}`,
    made.id,
  );
}

/**
 * Returns false when the user has no application with this id. A resume of
 * null removes the stored file, and undefined keeps it.
 */
export async function updateApplication(
  id: string,
  data: ApplicationInput,
  resume?: ResumeInput | null,
) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return false;
  const before = await db.jobApplication.findFirst({
    where: { id, userId },
    select: { status: true },
  });
  const { count } = await db.jobApplication.updateMany({
    where: { id, userId },
    data,
  });
  if (count === 0) return false;
  if (before && before.status !== data.status) {
    await logActivity(
      userId,
      "APPLICATION_MOVED",
      `Moved ${data.company} to ${STATUS_LABELS[data.status]}`,
      id,
    );
  }

  // Ownership was confirmed by the update above.
  if (resume === null) {
    await db.resume.deleteMany({ where: { applicationId: id } });
  } else if (resume) {
    await db.resume.upsert({
      where: { applicationId: id },
      create: { applicationId: id, ...toRow(resume) },
      update: toRow(resume),
    });
  }
  return true;
}

/** The stored resume, only if its application belongs to the user. */
export async function getResume(applicationId: string) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(applicationId).success) return null;
  return db.resume.findFirst({
    where: { applicationId, application: { userId } },
  });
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
  if (count > 0 && current.status !== status) {
    await logActivity(
      userId,
      "APPLICATION_MOVED",
      `Moved ${current.company} to ${STATUS_LABELS[status]}`,
      id,
    );
  }
  return count > 0;
}

/** Removes the follow-up date. False when the user has no such application. */
export async function clearFollowUp(id: string) {
  const { id: userId } = await requireUser();
  if (!applicationIdSchema.safeParse(id).success) return false;
  const { count } = await db.jobApplication.updateMany({
    where: { id, userId },
    data: { followUpAt: null },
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

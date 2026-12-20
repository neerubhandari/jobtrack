import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { STARTER_SKILLS } from "@/lib/starter-skills";
import {
  MAX_SKILLS,
  SKILL_STATUS_LABELS,
  skillIdSchema,
  skillNameKey,
  type SkillInput,
  type StarterRole,
} from "@/lib/validators/skill";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export type SaveResult = "saved" | "duplicate" | "full" | "missing";

// Prisma's code for breaking a unique constraint: here, the skill's name.
const isDuplicate = (error: unknown) =>
  (error as { code?: unknown } | null)?.code === "P2002";

export async function listSkills() {
  const { id: userId } = await requireUser();
  return db.skill.findMany({
    where: { userId },
    include: { topics: { select: { status: true } } },
    orderBy: [{ category: "asc" }, { nameKey: "asc" }],
  });
}

export async function getSkill(id: string) {
  const { id: userId } = await requireUser();
  if (!skillIdSchema.safeParse(id).success) return null;
  return db.skill.findFirst({ where: { id, userId } });
}

export async function createSkill(data: SkillInput): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  if ((await db.skill.count({ where: { userId } })) >= MAX_SKILLS) {
    return "full";
  }
  try {
    await db.skill.create({
      data: { ...data, userId, nameKey: skillNameKey(data.name) },
    });
  } catch (error) {
    if (isDuplicate(error)) return "duplicate";
    throw error;
  }
  return "saved";
}

export async function updateSkill(
  id: string,
  data: SkillInput,
): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  if (!skillIdSchema.safeParse(id).success) return "missing";
  try {
    const before = await db.skill.findFirst({
      where: { id, userId },
      select: { status: true },
    });
    const { count } = await db.skill.updateMany({
      where: { id, userId },
      data: { ...data, nameKey: skillNameKey(data.name) },
    });
    if (count > 0 && before && before.status !== data.status) {
      await logActivity(
        userId,
        "SKILL_UPDATED",
        `${data.name} is now ${SKILL_STATUS_LABELS[data.status]}`,
        id,
      );
    }
    return count > 0 ? "saved" : "missing";
  } catch (error) {
    if (isDuplicate(error)) return "duplicate";
    throw error;
  }
}

export async function deleteSkill(id: string) {
  const { id: userId } = await requireUser();
  if (!skillIdSchema.safeParse(id).success) return false;
  const { count } = await db.skill.deleteMany({ where: { id, userId } });
  return count > 0;
}

/** Adds the role's starter skills the user doesn't have. Returns how many. */
export async function addStarterSkills(role: StarterRole) {
  const { id: userId } = await requireUser();
  const existing = await db.skill.findMany({
    where: { userId },
    select: { nameKey: true },
  });
  const known = new Set(existing.map((skill) => skill.nameKey));
  const missing = STARTER_SKILLS[role]
    .map((skill) => ({ ...skill, userId, nameKey: skillNameKey(skill.name) }))
    .filter((skill) => !known.has(skill.nameKey))
    .slice(0, Math.max(0, MAX_SKILLS - existing.length));

  if (missing.length === 0) return 0;
  // Skipping duplicates covers a second click that arrives at the same time.
  const { count } = await db.skill.createMany({
    data: missing,
    skipDuplicates: true,
  });
  return count;
}

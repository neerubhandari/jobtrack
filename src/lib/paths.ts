import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { PATH_TEMPLATES, TEMPLATE_PREREQUISITES } from "@/lib/path-templates";
import { createsCycle } from "@/lib/roadmap";
import { starterQuestions } from "@/lib/starter-questions";
import { starterTopics } from "@/lib/starter-topics";
import {
  MAX_PREREQUISITES,
  pathIdSchema,
  PATH_LABELS,
  type PathKindValue,
  type PathSkillInput,
} from "@/lib/validators/path";
import { toNameKey } from "@/lib/validators/fields";
import { MAX_QUESTIONS } from "@/lib/validators/question";
import { MAX_SKILLS } from "@/lib/validators/skill";
import { MAX_TOPICS } from "@/lib/validators/topic";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

// Prisma's code for breaking a unique constraint.
const isDuplicate = (error: unknown) =>
  (error as { code?: unknown } | null)?.code === "P2002";

const withRoadmap = {
  stages: {
    orderBy: { position: "asc" },
    include: {
      skills: {
        orderBy: [{ position: "asc" }, { skillId: "asc" }],
        include: {
          skill: {
            include: {
              topics: { select: { status: true } },
              prerequisites: {
                include: {
                  prerequisite: {
                    include: { topics: { select: { status: true } } },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.CareerPathInclude;

export async function listPaths() {
  const { id: userId } = await requireUser();
  return db.careerPath.findMany({
    where: { userId },
    include: withRoadmap,
    orderBy: { kind: "asc" },
  });
}

export async function getPath(id: string) {
  const { id: userId } = await requireUser();
  if (!pathIdSchema.safeParse(id).success) return null;
  return db.careerPath.findFirst({
    where: { id, userId },
    include: withRoadmap,
  });
}

/** Adds a path from its template, reusing skills the user already has. */
export async function addPath(
  kind: PathKindValue,
): Promise<"added" | "duplicate" | "full"> {
  const { id: userId } = await requireUser();
  const stages = PATH_TEMPLATES[kind];
  const wanted = stages.flatMap((stage) => stage.skills);

  try {
    const result = await db.$transaction(async (tx) => {
      // First, so a path that already exists changes nothing.
      const path = await tx.careerPath.create({ data: { userId, kind } });

      const existing = await tx.skill.findMany({
        where: { userId },
        select: { id: true, nameKey: true },
      });
      const known = new Set(existing.map((skill) => skill.nameKey));
      const missing = wanted
        .filter((skill) => !known.has(toNameKey(skill.name)))
        .map((skill) => ({ ...skill, userId, nameKey: toNameKey(skill.name) }));
      // Thrown so the new path is rolled back.
      if (existing.length + missing.length > MAX_SKILLS) throw new LimitError();
      await tx.skill.createMany({ data: missing, skipDuplicates: true });

      const all = await tx.skill.findMany({
        where: { userId },
        select: { id: true, nameKey: true },
      });
      const ids = new Map(all.map((skill) => [skill.nameKey, skill.id]));

      // Only for skills made just now, so topics the user deleted stay gone.
      const topics = [];
      const questions = [];
      for (const skill of missing) {
        const skillId = ids.get(skill.nameKey)!;
        for (const [position, name] of starterTopics(skill.name).entries()) {
          topics.push({ userId, skillId, name, nameKey: toNameKey(name), position });
        }
        for (const [type, difficulty, text] of starterQuestions(skill.name)) {
          questions.push({ userId, skillId, type, difficulty, text });
        }
      }
      const [topicCount, questionCount] = await Promise.all([
        tx.topic.count({ where: { userId } }),
        tx.question.count({ where: { userId } }),
      ]);
      if (topicCount + topics.length <= MAX_TOPICS) {
        await tx.topic.createMany({ data: topics, skipDuplicates: true });
      }
      if (questionCount + questions.length <= MAX_QUESTIONS) {
        await tx.question.createMany({ data: questions });
      }

      for (const [position, stage] of stages.entries()) {
        const { id: stageId } = await tx.pathStage.create({
          data: { userId, pathId: path.id, name: stage.name, position },
        });
        await tx.pathSkill.createMany({
          data: stage.skills.map((skill, order) => ({
            userId,
            pathId: path.id,
            stageId,
            skillId: ids.get(toNameKey(skill.name))!,
            priority: stage.priority,
            position: order,
          })),
        });
      }

      const edges = await tx.skillPrerequisite.findMany({ where: { userId } });
      const added: { userId: string; skillId: string; prerequisiteId: string }[] = [];
      const inPath = new Set(wanted.map((skill) => toNameKey(skill.name)));
      for (const [name, before] of TEMPLATE_PREREQUISITES) {
        const [key, beforeKey] = [toNameKey(name), toNameKey(before)];
        if (!inPath.has(key) || !inPath.has(beforeKey)) continue;
        const skillId = ids.get(key)!;
        const prerequisiteId = ids.get(beforeKey)!;
        // The user may already require these the other way round.
        if (createsCycle([...edges, ...added], skillId, prerequisiteId)) {
          continue;
        }
        added.push({ userId, skillId, prerequisiteId });
      }
      await tx.skillPrerequisite.createMany({
        data: added,
        skipDuplicates: true,
      });
      return "added" as const;
    });
    await logActivity(
      userId,
      "PATH_ADDED",
      `Added the ${PATH_LABELS[kind]} path`,
    );
    return result;
  } catch (error) {
    if (error instanceof LimitError) return "full";
    if (isDuplicate(error)) return "duplicate";
    throw error;
  }
}

class LimitError extends Error {}

/** Removes the roadmap. The skills stay in the library. */
export async function deletePath(id: string) {
  const { id: userId } = await requireUser();
  if (!pathIdSchema.safeParse(id).success) return false;
  const { count } = await db.careerPath.deleteMany({ where: { id, userId } });
  return count > 0;
}

/** True when the stage and skill are both the user's, and the stage fits. */
async function ownsPlacement(userId: string, input: PathSkillInput) {
  const [stage, skill] = await Promise.all([
    db.pathStage.findFirst({
      where: { id: input.stageId, pathId: input.pathId, userId },
    }),
    db.skill.findFirst({ where: { id: input.skillId, userId } }),
  ]);
  return !!stage && !!skill;
}

export async function addSkillToPath(
  input: PathSkillInput,
): Promise<"saved" | "duplicate" | "missing"> {
  const { id: userId } = await requireUser();
  if (!(await ownsPlacement(userId, input))) return "missing";
  const position = await db.pathSkill.count({
    where: { stageId: input.stageId, userId },
  });
  try {
    await db.pathSkill.create({ data: { ...input, userId, position } });
  } catch (error) {
    if (isDuplicate(error)) return "duplicate";
    throw error;
  }
  return "saved";
}

/** Changes a skill's stage or priority within a path. */
export async function updatePathSkill(input: PathSkillInput) {
  const { id: userId } = await requireUser();
  if (!(await ownsPlacement(userId, input))) return false;
  const { pathId, skillId, stageId, priority } = input;
  const { count } = await db.pathSkill.updateMany({
    where: { pathId, skillId, userId },
    data: { stageId, priority },
  });
  return count > 0;
}

export async function removeSkillFromPath(pathId: string, skillId: string) {
  const { id: userId } = await requireUser();
  const ids = [pathId, skillId];
  if (!ids.every((id) => pathIdSchema.safeParse(id).success)) return false;
  const { count } = await db.pathSkill.deleteMany({
    where: { pathId, skillId, userId },
  });
  return count > 0;
}

export async function listPrerequisites() {
  const { id: userId } = await requireUser();
  return db.skillPrerequisite.findMany({ where: { userId } });
}

export async function addPrerequisite(
  skillId: string,
  prerequisiteId: string,
): Promise<"saved" | "cycle" | "full" | "missing"> {
  const { id: userId } = await requireUser();
  const owned = await db.skill.count({
    where: { userId, id: { in: [skillId, prerequisiteId] } },
  });
  if (skillId === prerequisiteId) return "cycle";
  if (owned !== 2) return "missing";

  const edges = await db.skillPrerequisite.findMany({ where: { userId } });
  if (createsCycle(edges, skillId, prerequisiteId)) return "cycle";
  if (edges.filter((e) => e.skillId === skillId).length >= MAX_PREREQUISITES) {
    return "full";
  }
  await db.skillPrerequisite.createMany({
    data: [{ userId, skillId, prerequisiteId }],
    skipDuplicates: true,
  });
  return "saved";
}

export async function removePrerequisite(
  skillId: string,
  prerequisiteId: string,
) {
  const { id: userId } = await requireUser();
  const ids = [skillId, prerequisiteId];
  if (!ids.every((id) => pathIdSchema.safeParse(id).success)) return;
  await db.skillPrerequisite.deleteMany({
    where: { skillId, prerequisiteId, userId },
  });
}

import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { starterTopics } from "@/lib/starter-topics";
import { toNameKey } from "@/lib/validators/fields";
import { SKILL_STATUS_LABELS, skillIdSchema } from "@/lib/validators/skill";
import {
  MAX_TOPICS,
  topicIdSchema,
  type TopicInput,
} from "@/lib/validators/topic";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export type TopicResult =
  | { result: "saved"; skillId: string }
  | { result: "duplicate" | "full" | "missing" };

// Prisma's code for breaking a unique constraint: here, the topic's name.
const isDuplicate = (error: unknown) =>
  (error as { code?: unknown } | null)?.code === "P2002";

const inOrder = [{ position: "asc" }, { createdAt: "asc" }] as const;

export async function getSkillWithTopics(skillId: string) {
  const { id: userId } = await requireUser();
  if (!skillIdSchema.safeParse(skillId).success) return null;
  return db.skill.findFirst({
    where: { id: skillId, userId },
    include: { topics: { orderBy: [...inOrder] } },
  });
}

export async function listTopics() {
  const { id: userId } = await requireUser();
  return db.topic.findMany({
    where: { userId },
    include: { skill: { select: { name: true } } },
    orderBy: [{ skill: { nameKey: "asc" } }, ...inOrder],
  });
}

export async function getTopic(id: string) {
  const { id: userId } = await requireUser();
  if (!topicIdSchema.safeParse(id).success) return null;
  return db.topic.findFirst({
    where: { id, userId },
    include: { skill: { select: { name: true } } },
  });
}

export async function createTopic(
  skillId: string,
  data: TopicInput,
): Promise<TopicResult> {
  const { id: userId } = await requireUser();
  if (!skillIdSchema.safeParse(skillId).success) return { result: "missing" };
  const skill = await db.skill.findFirst({ where: { id: skillId, userId } });
  if (!skill) return { result: "missing" };
  if ((await db.topic.count({ where: { userId } })) >= MAX_TOPICS) {
    return { result: "full" };
  }
  const position = await db.topic.count({ where: { skillId, userId } });
  try {
    await db.topic.create({
      data: {
        ...data,
        userId,
        skillId,
        position,
        nameKey: toNameKey(data.name),
      },
    });
  } catch (error) {
    if (isDuplicate(error)) return { result: "duplicate" };
    throw error;
  }
  return { result: "saved", skillId };
}

export async function updateTopic(
  id: string,
  data: TopicInput,
): Promise<TopicResult> {
  const { id: userId } = await requireUser();
  if (!topicIdSchema.safeParse(id).success) return { result: "missing" };
  const topic = await db.topic.findFirst({ where: { id, userId } });
  if (!topic) return { result: "missing" };
  try {
    await db.topic.updateMany({
      where: { id, userId },
      data: { ...data, nameKey: toNameKey(data.name) },
    });
    if (topic.status !== data.status) {
      await logActivity(
        userId,
        "TOPIC_UPDATED",
        `${data.name} is now ${SKILL_STATUS_LABELS[data.status]}`,
        id,
      );
    }
  } catch (error) {
    if (isDuplicate(error)) return { result: "duplicate" };
    throw error;
  }
  return { result: "saved", skillId: topic.skillId };
}

export async function deleteTopic(id: string) {
  const { id: userId } = await requireUser();
  if (!topicIdSchema.safeParse(id).success) return false;
  const { count } = await db.topic.deleteMany({ where: { id, userId } });
  return count > 0;
}

/** Adds the skill's starter topics that are not there yet. Returns how many. */
export async function addStarterTopics(skillId: string) {
  const { id: userId } = await requireUser();
  const skill = await getSkillWithTopics(skillId);
  if (!skill) return 0;

  const known = new Set(skill.topics.map((topic) => topic.nameKey));
  const room = MAX_TOPICS - (await db.topic.count({ where: { userId } }));
  const missing = starterTopics(skill.name)
    .filter((name) => !known.has(toNameKey(name)))
    .slice(0, Math.max(0, room))
    .map((name, index) => ({
      userId,
      skillId,
      name,
      nameKey: toNameKey(name),
      position: skill.topics.length + index,
    }));

  if (missing.length === 0) return 0;
  const { count } = await db.topic.createMany({
    data: missing,
    skipDuplicates: true,
  });
  return count;
}

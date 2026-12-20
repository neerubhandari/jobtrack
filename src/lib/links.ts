import "server-only";

import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import type { LinkInput } from "@/lib/validators/link";

/**
 * The skill and topic ids to store, or null when the user does not own what was
 * picked. A topic brings its skill with it.
 */
export async function resolveLink(userId: string, link: LinkInput) {
  if (!link) return { skillId: null, topicId: null };
  if (link.type === "skill") {
    const skill = await db.skill.findFirst({ where: { id: link.id, userId } });
    return skill ? { skillId: skill.id, topicId: null } : null;
  }
  const topic = await db.topic.findFirst({ where: { id: link.id, userId } });
  return topic ? { skillId: topic.skillId, topicId: topic.id } : null;
}

/** The choices for "About": every skill, each followed by its topics. */
export async function listLinkOptions() {
  const { id: userId } = await requireUser();
  const skills = await db.skill.findMany({
    where: { userId },
    orderBy: { nameKey: "asc" },
    select: {
      id: true,
      name: true,
      topics: {
        orderBy: { position: "asc" },
        select: { id: true, name: true },
      },
    },
  });
  return Object.fromEntries(
    skills.flatMap((skill) => [
      [`skill:${skill.id}`, skill.name],
      ...skill.topics.map((topic) => [
        `topic:${topic.id}`,
        `${skill.name} › ${topic.name}`,
      ]),
    ]),
  );
}

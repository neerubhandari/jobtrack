import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { resolveLink } from "@/lib/links";
import { starterQuestions } from "@/lib/starter-questions";
import { toNameKey } from "@/lib/validators/fields";
import {
  MAX_QUESTIONS,
  questionIdSchema,
  type PracticeInput,
  type QuestionInput,
} from "@/lib/validators/question";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope.

export type SaveResult =
  | { result: "saved"; id: string }
  | { result: "full" | "missing" };

const about = {
  skill: { select: { id: true, name: true } },
  topic: { select: { id: true, name: true } },
} as const;

/** Least recently practiced first, so practice starts where it is needed. */
export async function listQuestions(
  filter: { skillId?: string; topicId?: string } = {},
) {
  const { id: userId } = await requireUser();
  return db.question.findMany({
    where: { ...filter, userId },
    include: about,
    orderBy: [
      { lastPracticedAt: { sort: "asc", nulls: "first" } },
      { createdAt: "asc" },
    ],
  });
}

export async function getQuestion(id: string) {
  const { id: userId } = await requireUser();
  if (!questionIdSchema.safeParse(id).success) return null;
  return db.question.findFirst({ where: { id, userId }, include: about });
}

/** Creates a question, or updates the one with this id. */
export async function saveQuestion(
  id: string | null,
  { link, ...data }: QuestionInput,
): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  const ids = await resolveLink(userId, link);
  if (!ids) return { result: "missing" };

  if (id === null) {
    if ((await db.question.count({ where: { userId } })) >= MAX_QUESTIONS) {
      return { result: "full" };
    }
    const made = await db.question.create({
      data: { ...data, ...ids, userId },
    });
    return { result: "saved", id: made.id };
  }
  if (!questionIdSchema.safeParse(id).success) return { result: "missing" };
  const { count } = await db.question.updateMany({
    where: { id, userId },
    data: { ...data, ...ids },
  });
  return count > 0 ? { result: "saved", id } : { result: "missing" };
}

export async function recordPractice({ id, ...data }: PracticeInput) {
  const { id: userId } = await requireUser();
  const { count } = await db.question.updateMany({
    where: { id, userId },
    data: { ...data, lastPracticedAt: new Date() },
  });
  if (count > 0) {
    const question = await db.question.findFirst({
      where: { id, userId },
      select: { text: true },
    });
    await logActivity(
      userId,
      "QUESTION_PRACTICED",
      `Practiced: ${question?.text ?? "a question"}`,
      id,
    );
  }
  return count > 0;
}

export async function deleteQuestion(id: string) {
  const { id: userId } = await requireUser();
  if (!questionIdSchema.safeParse(id).success) return;
  await db.question.deleteMany({ where: { id, userId } });
}

/** Adds the skill's starter questions that are not there yet. */
export async function addStarterQuestions(skillId: string) {
  const { id: userId } = await requireUser();
  const skill = await db.skill.findFirst({ where: { id: skillId, userId } });
  if (!skill) return 0;

  const existing = await db.question.findMany({
    where: { skillId, userId },
    select: { text: true },
  });
  const known = new Set(existing.map((q) => toNameKey(q.text)));
  const room =
    MAX_QUESTIONS - (await db.question.count({ where: { userId } }));
  const missing = starterQuestions(skill.name)
    .filter(([, , text]) => !known.has(toNameKey(text)))
    .slice(0, Math.max(0, room))
    .map(([type, difficulty, text]) => ({
      userId,
      skillId,
      type,
      difficulty,
      text,
    }));

  if (missing.length === 0) return 0;
  const { count } = await db.question.createMany({ data: missing });
  return count;
}

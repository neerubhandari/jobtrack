import "server-only";

import { requireUser } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import {
  DEFAULT_CHECKLISTS,
  QUESTION_TYPE_FOR_INTERVIEW,
} from "@/lib/interview-rows";
import {
  checklistTextSchema,
  interviewIdSchema,
  MAX_ATTACHED,
  MAX_CHECKLIST_ITEMS,
  MAX_INTERVIEWS,
  INTERVIEW_TYPE_LABELS,
  type InterviewInput,
} from "@/lib/validators/interview";
import { MAX_QUESTIONS } from "@/lib/validators/question";

// Every query here is scoped to the signed-in user. Ids from the client only
// ever narrow that scope. The database also refuses links across users.

export type SaveResult =
  | { result: "saved"; id: string }
  | { result: "full" | "missing" };

const application = {
  application: { select: { id: true, company: true, role: true } },
} as const;

export async function listInterviews() {
  const { id: userId } = await requireUser();
  return db.interview.findMany({
    where: { userId },
    include: {
      ...application,
      checklist: { select: { done: true } },
      questions: { select: { question: { select: { status: true } } } },
    },
    orderBy: { scheduledAt: "asc" },
  });
}

/** An application's interviews, soonest first. */
export async function listApplicationInterviews(applicationId: string) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(applicationId).success) return [];
  return db.interview.findMany({
    where: { userId, applicationId },
    select: { id: true, type: true, status: true, scheduledAt: true },
    orderBy: { scheduledAt: "asc" },
  });
}

export async function getInterview(id: string) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(id).success) return null;
  return db.interview.findFirst({
    where: { id, userId },
    include: {
      ...application,
      checklist: { orderBy: [{ position: "asc" }, { id: "asc" }] },
      skills: {
        select: {
          skill: {
            select: {
              id: true,
              name: true,
              status: true,
              topics: { select: { status: true } },
            },
          },
        },
      },
      topics: {
        select: {
          topic: {
            select: {
              id: true,
              name: true,
              status: true,
              skill: { select: { name: true } },
            },
          },
        },
      },
      questions: {
        select: {
          question: {
            select: { id: true, text: true, status: true, confidence: true },
          },
        },
      },
    },
  });
}

/** Creates an interview, with the usual checklist, or updates the one given. */
export async function saveInterview(
  id: string | null,
  data: InterviewInput,
): Promise<SaveResult> {
  const { id: userId } = await requireUser();
  const owned = await db.jobApplication.findFirst({
    where: { id: data.applicationId, userId },
    select: { id: true },
  });
  if (!owned) return { result: "missing" };

  if (id === null) {
    if ((await db.interview.count({ where: { userId } })) >= MAX_INTERVIEWS) {
      return { result: "full" };
    }
    const made = await db.interview.create({
      data: {
        ...data,
        userId,
        checklist: {
          // userId comes from the interview, through the composite key.
          create: DEFAULT_CHECKLISTS[data.type].map((text, position) => ({
            text,
            position,
          })),
        },
      },
    });
    await logActivity(
      userId,
      "INTERVIEW_SCHEDULED",
      `Scheduled a ${INTERVIEW_TYPE_LABELS[data.type].toLowerCase()} interview`,
      made.id,
    );
    return { result: "saved", id: made.id };
  }
  if (!interviewIdSchema.safeParse(id).success) return { result: "missing" };
  const { count } = await db.interview.updateMany({
    where: { id, userId },
    data,
  });
  return count > 0 ? { result: "saved", id } : { result: "missing" };
}

export async function deleteInterview(id: string) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(id).success) return;
  await db.interview.deleteMany({ where: { id, userId } });
}

const ownsInterview = async (userId: string, id: string) =>
  interviewIdSchema.safeParse(id).success &&
  (await db.interview.count({ where: { id, userId } })) > 0;

export async function addChecklistItem(interviewId: string, text: string) {
  const { id: userId } = await requireUser();
  const parsed = checklistTextSchema.safeParse(text);
  if (!parsed.success || !(await ownsInterview(userId, interviewId))) {
    return false;
  }
  const count = await db.interviewChecklistItem.count({
    where: { interviewId, userId },
  });
  if (count >= MAX_CHECKLIST_ITEMS) return false;
  await db.interviewChecklistItem.create({
    data: { userId, interviewId, text: parsed.data, position: count },
  });
  return true;
}

export async function setChecklistItem(
  interviewId: string,
  itemId: string,
  done: boolean,
) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(itemId).success) return;
  await db.interviewChecklistItem.updateMany({
    where: { id: itemId, interviewId, userId },
    data: { done },
  });
}

export async function removeChecklistItem(interviewId: string, itemId: string) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(itemId).success) return;
  await db.interviewChecklistItem.deleteMany({
    where: { id: itemId, interviewId, userId },
  });
}

export type AttachKind = "skill" | "topic" | "question";

/** Attaches something of the user's own. False if it is not theirs or full. */
export async function attach(
  interviewId: string,
  kind: AttachKind,
  targetId: string,
) {
  const { id: userId } = await requireUser();
  if (
    !interviewIdSchema.safeParse(targetId).success ||
    !(await ownsInterview(userId, interviewId))
  ) {
    return false;
  }
  const where = { interviewId, userId };

  if (kind === "skill") {
    if (!(await db.skill.count({ where: { id: targetId, userId } }))) return false;
    if ((await db.interviewSkill.count({ where })) >= MAX_ATTACHED) return false;
    await db.interviewSkill.createMany({
      data: [{ ...where, skillId: targetId }],
      skipDuplicates: true,
    });
  } else if (kind === "topic") {
    if (!(await db.topic.count({ where: { id: targetId, userId } }))) return false;
    if ((await db.interviewTopic.count({ where })) >= MAX_ATTACHED) return false;
    await db.interviewTopic.createMany({
      data: [{ ...where, topicId: targetId }],
      skipDuplicates: true,
    });
  } else {
    if (!(await db.question.count({ where: { id: targetId, userId } }))) return false;
    if ((await db.interviewQuestion.count({ where })) >= MAX_ATTACHED) return false;
    await db.interviewQuestion.createMany({
      data: [{ ...where, questionId: targetId }],
      skipDuplicates: true,
    });
  }
  return true;
}

export async function detach(
  interviewId: string,
  kind: AttachKind,
  targetId: string,
) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(targetId).success) return;
  const where = { interviewId, userId };
  if (kind === "skill") {
    await db.interviewSkill.deleteMany({ where: { ...where, skillId: targetId } });
  } else if (kind === "topic") {
    await db.interviewTopic.deleteMany({ where: { ...where, topicId: targetId } });
  } else {
    await db.interviewQuestion.deleteMany({
      where: { ...where, questionId: targetId },
    });
  }
}

/** Writes a new question, which also joins Practice Questions, and attaches it. */
export async function addInterviewQuestion(interviewId: string, text: string) {
  const { id: userId } = await requireUser();
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 2000) return false;
  const interview = await db.interview.findFirst({
    where: { id: interviewId, userId },
    select: { type: true },
  });
  if (!interview) return false;
  if ((await db.question.count({ where: { userId } })) >= MAX_QUESTIONS) {
    return false;
  }
  if (
    (await db.interviewQuestion.count({ where: { interviewId, userId } })) >=
    MAX_ATTACHED
  ) {
    return false;
  }
  await db.$transaction(async (tx) => {
    const question = await tx.question.create({
      data: {
        userId,
        text: trimmed,
        type: QUESTION_TYPE_FOR_INTERVIEW[interview.type],
      },
    });
    await tx.interviewQuestion.create({
      data: { userId, interviewId, questionId: question.id },
    });
  });
  return true;
}

/** What can still be attached: the user's own, minus what is attached. */
export async function listAttachOptions(interviewId: string) {
  const { id: userId } = await requireUser();
  if (!interviewIdSchema.safeParse(interviewId).success) {
    return { skills: [], topics: [], questions: [] };
  }
  const notAttached = { none: { interviewId } };
  const [skills, topics, questions] = await Promise.all([
    db.skill.findMany({
      where: { userId, interviewSkills: notAttached },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    db.topic.findMany({
      where: { userId, interviewTopics: notAttached },
      select: { id: true, name: true, skill: { select: { name: true } } },
      orderBy: [{ skill: { name: "asc" } }, { name: "asc" }],
    }),
    db.question.findMany({
      where: { userId, interviews: notAttached },
      select: { id: true, text: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  return { skills, topics, questions };
}

import { z } from "zod";

import { optionalText } from "@/lib/validators/fields";

// Each list must match its enum in prisma/schema.prisma.
export const INTERVIEW_TYPES = [
  "HR",
  "TECHNICAL",
  "CODING",
  "SYSTEM_DESIGN",
  "FINAL",
] as const;

export type InterviewTypeValue = (typeof INTERVIEW_TYPES)[number];

export const INTERVIEW_TYPE_LABELS: Record<InterviewTypeValue, string> = {
  HR: "HR",
  TECHNICAL: "Technical",
  CODING: "Coding",
  SYSTEM_DESIGN: "System design",
  FINAL: "Final",
};

export const INTERVIEW_STATUSES = [
  "SCHEDULED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type InterviewStatusValue = (typeof INTERVIEW_STATUSES)[number];

export const INTERVIEW_STATUS_LABELS: Record<InterviewStatusValue, string> = {
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const INTERVIEW_OUTCOMES = [
  "PENDING",
  "PASSED",
  "REJECTED",
  "WAITING",
] as const;

export type InterviewOutcomeValue = (typeof INTERVIEW_OUTCOMES)[number];

export const INTERVIEW_OUTCOME_LABELS: Record<InterviewOutcomeValue, string> = {
  PENDING: "Pending",
  PASSED: "Passed",
  REJECTED: "Rejected",
  WAITING: "Waiting to hear back",
};

/** Keep one account, including a demo one, from growing without limit. */
export const MAX_INTERVIEWS = 500;
export const MAX_CHECKLIST_ITEMS = 50;
/** Skills, topics and questions attached to one interview, each. */
export const MAX_ATTACHED = 100;

// What a datetime-local input sends. Kept as the wall-clock time entered and
// stored as UTC, so it reads back the same wherever the server runs.
const WHEN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export const interviewSchema = z.object({
  applicationId: z.uuid("Choose an application"),
  scheduledAt: z
    .string()
    .regex(WHEN, "Enter a valid date and time")
    .transform((value) => new Date(`${value}:00Z`))
    .refine((date) => !Number.isNaN(date.getTime()), "Enter a valid date and time"),
  type: z.enum(INTERVIEW_TYPES).default("TECHNICAL"),
  status: z.enum(INTERVIEW_STATUSES).default("SCHEDULED"),
  outcome: z.enum(INTERVIEW_OUTCOMES).default("PENDING"),
  notes: optionalText("Notes", 10000),
  feedback: optionalText("Feedback", 10000),
});

export type InterviewInput = z.infer<typeof interviewSchema>;

export const interviewIdSchema = z.uuid();

export const checklistTextSchema = z
  .string()
  .trim()
  .min(1, "Enter a task")
  .max(200, "A task must be 200 characters or fewer");

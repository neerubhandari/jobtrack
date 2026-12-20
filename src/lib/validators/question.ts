import { z } from "zod";

import {
  optionalConfidence,
  optionalText,
} from "@/lib/validators/fields";
import { optionalLink } from "@/lib/validators/link";

// Each list must match its enum in prisma/schema.prisma.
export const QUESTION_TYPES = [
  "TECHNICAL",
  "CONCEPTUAL",
  "CODING",
  "SCENARIO",
] as const;

export type QuestionTypeValue = (typeof QUESTION_TYPES)[number];

export const QUESTION_TYPE_LABELS: Record<QuestionTypeValue, string> = {
  TECHNICAL: "Technical",
  CONCEPTUAL: "Conceptual",
  CODING: "Coding",
  SCENARIO: "Scenario",
};

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;

export type DifficultyValue = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<DifficultyValue, string> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
};

export const PRACTICE_STATUSES = [
  "NOT_PRACTICED",
  "PRACTICING",
  "CONFIDENT",
] as const;

export type PracticeStatusValue = (typeof PRACTICE_STATUSES)[number];

export const PRACTICE_STATUS_LABELS: Record<PracticeStatusValue, string> = {
  NOT_PRACTICED: "Not practiced",
  PRACTICING: "Practicing",
  CONFIDENT: "Confident",
};

/** Keeps one account, including a demo one, from growing without limit. */
export const MAX_QUESTIONS = 1000;

export const questionSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Question is required")
    .max(2000, "Question must be 2,000 characters or fewer"),
  link: optionalLink,
  type: z.enum(QUESTION_TYPES).default("TECHNICAL"),
  difficulty: z.enum(DIFFICULTIES).default("MEDIUM"),
  status: z.enum(PRACTICE_STATUSES).default("NOT_PRACTICED"),
  confidence: optionalConfidence,
  answer: optionalText("Your answer", 10000),
  reference: optionalText("Reference answer", 10000),
  // A checkbox sends "on", or nothing at all.
  reviewLater: z
    .string()
    .optional()
    .transform((value) => value === "on"),
});

export type QuestionInput = z.infer<typeof questionSchema>;

/** What practice mode records after one question. */
export const practiceSchema = z.object({
  id: z.uuid(),
  status: z.enum(PRACTICE_STATUSES),
  confidence: z.number().int().min(1).max(5).nullable(),
  reviewLater: z.boolean(),
  answer: z
    .string()
    .trim()
    .min(1)
    .max(10000, "Your answer must be 10,000 characters or fewer")
    .optional(),
});

export type PracticeInput = z.infer<typeof practiceSchema>;

export const questionIdSchema = z.uuid();

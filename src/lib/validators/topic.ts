import { z } from "zod";

import {
  optionalConfidence,
  optionalDate,
  optionalText,
} from "@/lib/validators/fields";
import { SKILL_STATUSES } from "@/lib/validators/skill";

/** Keeps one account, including a demo one, from growing without limit. */
export const MAX_TOPICS = 1000;

export const topicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  status: z.enum(SKILL_STATUSES).default("TO_LEARN"),
  confidence: optionalConfidence,
  description: optionalText("Description", 500),
  notes: optionalText("Notes", 5000),
  exercises: optionalText("Exercises", 5000),
  lastStudiedAt: optionalDate,
  nextReviewAt: optionalDate,
});

export type TopicInput = z.infer<typeof topicSchema>;

export const topicIdSchema = z.uuid();

import { CONFIDENCE_VALUES } from "@/lib/validators/fields";
import type { SkillStatusValue } from "@/lib/validators/skill";

// Pure helpers. Safe to use in the browser.

export const CONFIDENCE_LABELS = Object.fromEntries(
  CONFIDENCE_VALUES.map((value) => [value, `${value} of 5`]),
);

const STATUS_PROGRESS: Record<SkillStatusValue, number> = {
  TO_LEARN: 0,
  LEARNING: 33,
  PRACTICING: 66,
  READY: 100,
};

/** The average of the topics, or the skill's own status when it has none. */
export function skillProgress(
  status: SkillStatusValue,
  topics: { status: SkillStatusValue }[],
) {
  if (topics.length === 0) return STATUS_PROGRESS[status];
  const total = topics.reduce((sum, t) => sum + STATUS_PROGRESS[t.status], 0);
  return Math.round(total / topics.length);
}

/** True when the revision date is today or has passed. */
export function isDue(nextReviewAt: Date | null, now: Date) {
  return (
    nextReviewAt !== null &&
    nextReviewAt.toISOString().slice(0, 10) <= now.toISOString().slice(0, 10)
  );
}

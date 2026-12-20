import { formatDate } from "@/lib/dashboard";
import { isDue } from "@/lib/progress";
import type { SkillStatusValue } from "@/lib/validators/skill";

/** Only what the topic lists show is sent to the browser. */
export function toTopicRow(
  topic: {
    id: string;
    name: string;
    status: SkillStatusValue;
    confidence: number | null;
    nextReviewAt: Date | null;
    skill?: { name: string };
  },
  now: Date,
) {
  return {
    id: topic.id,
    name: topic.name,
    skillName: topic.skill?.name,
    status: topic.status,
    confidence: topic.confidence,
    nextReview: formatDate(topic.nextReviewAt),
    due: isDue(topic.nextReviewAt, now),
  };
}

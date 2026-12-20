import type {
  InterviewOutcomeValue,
  InterviewStatusValue,
  InterviewTypeValue,
} from "@/lib/validators/interview";

// Pure helpers. Safe to use in the browser.

/** The tasks that usually matter for each kind of interview. */
export const DEFAULT_CHECKLISTS: Record<InterviewTypeValue, string[]> = {
  HR: [
    "Research the company and its products",
    "Prepare your story: who you are and why this role",
    "Prepare answers about strengths, weaknesses and gaps",
    "Decide on your salary expectations",
    "Prepare questions to ask them",
  ],
  TECHNICAL: [
    "Read the job description again",
    "Revise the key skills for this role",
    "Practice the likely technical questions",
    "Prepare examples of projects you built",
    "Prepare questions to ask them",
  ],
  CODING: [
    "Practice 3 coding problems",
    "Revise data structures and complexity",
    "Test your editor, mic and internet",
    "Practice explaining your thinking out loud",
  ],
  SYSTEM_DESIGN: [
    "Revise scaling, caching and databases",
    "Practice one full design from the requirements",
    "Prepare the trade-offs you would explain",
  ],
  FINAL: [
    "Review notes from earlier rounds",
    "Prepare questions for the team and manager",
    "Think through the offer and what you need",
  ],
};

/** The kind of question that fits a new question for an interview. */
export const QUESTION_TYPE_FOR_INTERVIEW = {
  HR: "SCENARIO",
  TECHNICAL: "TECHNICAL",
  CODING: "CODING",
  SYSTEM_DESIGN: "SCENARIO",
  FINAL: "SCENARIO",
} as const;

/**
 * Preparation, 0 to 100: ticked tasks and questions you are confident about,
 * out of all tasks and questions. 0 when there is nothing to do yet.
 */
export function prepProgress(
  checklist: { done: boolean }[],
  questions: { status: string }[],
) {
  const total = checklist.length + questions.length;
  if (total === 0) return 0;
  const done =
    checklist.filter((item) => item.done).length +
    questions.filter((q) => q.status === "CONFIDENT").length;
  return Math.round((done / total) * 100);
}

type Dated = {
  scheduledAt: Date;
  status: InterviewStatusValue;
  outcome?: InterviewOutcomeValue;
};

/**
 * Upcoming: scheduled from the start of today (UTC), soonest first. Everything
 * else is past, most recent first.
 */
export function splitInterviews<T extends Dated>(items: T[], now: Date) {
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  const isUpcoming = (item: T) =>
    item.status === "SCHEDULED" && item.scheduledAt >= today;
  return {
    upcoming: items
      .filter(isUpcoming)
      .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime()),
    past: items
      .filter((item) => !isUpcoming(item))
      .sort((a, b) => b.scheduledAt.getTime() - a.scheduledAt.getTime()),
  };
}

/** The entered time, as shown. UTC on purpose: see interviewSchema. */
export const formatWhen = (date: Date) =>
  date.toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  });

/** The value for a datetime-local input. */
export const toInputValue = (date: Date) => date.toISOString().slice(0, 16);

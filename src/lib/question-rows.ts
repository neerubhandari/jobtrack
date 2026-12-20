import type {
  DifficultyValue,
  PracticeStatusValue,
  QuestionTypeValue,
} from "@/lib/validators/question";

type Named = { id: string; name: string } | null;

/** Only what the lists and practice mode need is sent to the browser. */
export const toQuestionRow = (question: {
  id: string;
  text: string;
  type: QuestionTypeValue;
  difficulty: DifficultyValue;
  status: PracticeStatusValue;
  confidence: number | null;
  reviewLater: boolean;
  answer: string | null;
  reference: string | null;
  skill: Named;
  topic: Named;
}) => ({
  id: question.id,
  text: question.text,
  type: question.type,
  difficulty: question.difficulty,
  status: question.status,
  confidence: question.confidence,
  reviewLater: question.reviewLater,
  answer: question.answer,
  reference: question.reference,
  skillId: question.skill?.id ?? null,
  about:
    [question.skill?.name, question.topic?.name].filter(Boolean).join(" › ") ||
    null,
});

export type QuestionRow = ReturnType<typeof toQuestionRow>;

export type QuestionFilter = {
  query: string;
  skillId: string;
  type: QuestionTypeValue | "ALL";
  difficulty: DifficultyValue | "ALL";
  status: PracticeStatusValue | "ALL";
  reviewOnly: boolean;
};

export const NO_FILTER: QuestionFilter = {
  query: "",
  skillId: "ALL",
  type: "ALL",
  difficulty: "ALL",
  status: "ALL",
  reviewOnly: false,
};

export function filterQuestions<
  T extends Pick<
    QuestionRow,
    | "text"
    | "about"
    | "skillId"
    | "type"
    | "difficulty"
    | "status"
    | "reviewLater"
  >,
>(questions: T[], filter: QuestionFilter) {
  const needle = filter.query.trim().toLowerCase();
  return questions.filter(
    (q) =>
      (filter.skillId === "ALL" || q.skillId === filter.skillId) &&
      (filter.type === "ALL" || q.type === filter.type) &&
      (filter.difficulty === "ALL" || q.difficulty === filter.difficulty) &&
      (filter.status === "ALL" || q.status === filter.status) &&
      (!filter.reviewOnly || q.reviewLater) &&
      `${q.text} ${q.about ?? ""}`.toLowerCase().includes(needle),
  );
}

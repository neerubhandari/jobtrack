import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { QuestionRow } from "@/lib/question-rows";
import {
  DIFFICULTY_LABELS,
  PRACTICE_STATUS_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/validators/question";

export function QuestionList({ questions }: { questions: QuestionRow[] }) {
  return (
    <ul aria-label="Questions" className="flex flex-col gap-2">
      {questions.map((question) => (
        <li
          key={question.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3"
        >
          <div className="min-w-0">
            <Link
              href={`/dashboard/learning/questions/${question.id}`}
              className="font-medium break-words hover:underline"
            >
              {question.text}
            </Link>
            <p className="text-xs text-muted-foreground">
              {question.about ?? "General"} ·{" "}
              {QUESTION_TYPE_LABELS[question.type]} ·{" "}
              {DIFFICULTY_LABELS[question.difficulty]}
              {!question.answer && " · No answer yet"}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {question.reviewLater && (
              <Badge className="bg-amber-100 text-amber-800">
                Review later
              </Badge>
            )}
            <Badge variant="secondary">
              {PRACTICE_STATUS_LABELS[question.status]}
            </Badge>
          </div>
        </li>
      ))}
    </ul>
  );
}

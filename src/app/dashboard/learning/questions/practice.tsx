"use client";

import { useState, useTransition } from "react";

import { savePractice } from "@/app/dashboard/learning/questions/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { QuestionRow } from "@/lib/question-rows";
import {
  PRACTICE_STATUS_LABELS,
  type PracticeStatusValue,
} from "@/lib/validators/question";

/** One question at a time, with the answers hidden until asked for. */
export function Practice({
  questions,
  onExit,
}: {
  questions: QuestionRow[];
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);

  if (index >= questions.length) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="status">
          Done. You went through {questions.length}{" "}
          {questions.length === 1 ? "question" : "questions"}.
        </p>
        <Button type="button" onClick={onExit}>
          Back to the library
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Question {index + 1} of {questions.length}
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={onExit}>
          Stop practicing
        </Button>
      </div>
      <PracticeCard
        // Fresh state for each question.
        key={questions[index].id}
        question={questions[index]}
        onNext={() => setIndex(index + 1)}
      />
    </div>
  );
}

function PracticeCard({
  question,
  onNext,
}: {
  question: QuestionRow;
  onNext: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [shown, setShown] = useState(false);
  const [keepDraft, setKeepDraft] = useState(!question.answer);
  const [confidence, setConfidence] = useState(question.confidence);
  const [reviewLater, setReviewLater] = useState(question.reviewLater);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function finish(status: PracticeStatusValue) {
    startTransition(async () => {
      const result = await savePractice({
        id: question.id,
        status,
        confidence,
        reviewLater,
        answer: keepDraft && draft.trim() ? draft : undefined,
      });
      if (result.error) setError(result.error);
      else onNext();
    });
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <p className="text-xs text-muted-foreground">
          {question.about ?? "General"}
        </p>
        <h2 className="text-lg font-semibold break-words">{question.text}</h2>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`draft-${question.id}`}>Try it first</Label>
          <Textarea
            id={`draft-${question.id}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={6}
            maxLength={10000}
            placeholder="Say it aloud, or write it here."
          />
        </div>
        {!shown ? (
          <Button type="button" className="self-start" onClick={() => setShown(true)}>
            Show answers
          </Button>
        ) : (
          <>
            {[
              ["Your saved answer", question.answer],
              ["Reference answer", question.reference],
            ].map(([label, text]) => (
              <section key={label}>
                <h3 className="text-sm font-semibold">{label}</h3>
                <p className="text-sm whitespace-pre-wrap">
                  {text ?? "Not written yet."}
                </p>
              </section>
            ))}
            {draft.trim() && (
              <Label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={keepDraft}
                  onChange={(event) => setKeepDraft(event.target.checked)}
                />
                {question.answer
                  ? "Replace my saved answer with what I just typed"
                  : "Save what I typed as my answer"}
              </Label>
            )}
            <div
              role="group"
              aria-label="Confidence"
              className="flex flex-wrap items-center gap-1"
            >
              <span className="mr-1 text-sm">Confidence</span>
              {[1, 2, 3, 4, 5].map((value) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={confidence === value ? "default" : "outline"}
                  aria-pressed={confidence === value}
                  onClick={() => setConfidence(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
            <Label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={reviewLater}
                onChange={(event) => setReviewLater(event.target.checked)}
              />
              Review later
            </Label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {(["PRACTICING", "CONFIDENT"] as const).map((status) => (
                <Button
                  key={status}
                  type="button"
                  variant={status === "CONFIDENT" ? "default" : "outline"}
                  disabled={pending}
                  onClick={() => finish(status)}
                >
                  {status === "CONFIDENT"
                    ? PRACTICE_STATUS_LABELS[status]
                    : "Still practicing"}
                </Button>
              ))}
            </div>
          </>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-end"
          onClick={onNext}
        >
          Skip
        </Button>
      </CardContent>
    </Card>
  );
}

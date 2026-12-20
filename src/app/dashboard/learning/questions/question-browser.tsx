"use client";

import { useState } from "react";

import { Practice } from "@/app/dashboard/learning/questions/practice";
import { QuestionList } from "@/app/dashboard/learning/questions/question-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  filterQuestions,
  NO_FILTER,
  type QuestionFilter,
  type QuestionRow,
} from "@/lib/question-rows";
import {
  DIFFICULTY_LABELS,
  PRACTICE_STATUS_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/validators/question";

export function QuestionBrowser({
  questions,
  skills,
}: {
  questions: QuestionRow[];
  skills: Record<string, string>;
}) {
  const [filter, setFilter] = useState<QuestionFilter>(NO_FILTER);
  // The ids being practiced, so saving an answer does not reorder them.
  const [session, setSession] = useState<string[]>();
  const visible = filterQuestions(questions, filter);

  if (session) {
    return (
      <Practice
        questions={session.flatMap(
          (id) => questions.find((q) => q.id === id) ?? [],
        )}
        onExit={() => setSession(undefined)}
      />
    );
  }

  const select = (
    key: "skillId" | "type" | "difficulty" | "status",
    label: string,
    all: string,
    options: Record<string, string>,
  ) => {
    const items: Record<string, string> = { ALL: all, ...options };
    return (
      <Select
        items={items}
        value={filter[key]}
        onValueChange={(value) =>
          setFilter({ ...filter, [key]: value ?? "ALL" })
        }
      >
        <SelectTrigger aria-label={label} className="w-full sm:w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(items).map(([value, text]) => (
            <SelectItem key={value} value={value}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search questions"
          placeholder="Search question or topic…"
          value={filter.query}
          onChange={(event) =>
            setFilter({ ...filter, query: event.target.value })
          }
          className="w-full sm:w-60"
        />
        {select("skillId", "Skill filter", "All skills", skills)}
        {select("type", "Type filter", "All types", QUESTION_TYPE_LABELS)}
        {select("difficulty", "Difficulty filter", "All difficulties", DIFFICULTY_LABELS)}
        {select("status", "Status filter", "All statuses", PRACTICE_STATUS_LABELS)}
        <Button
          type="button"
          size="sm"
          variant={filter.reviewOnly ? "default" : "outline"}
          aria-pressed={filter.reviewOnly}
          onClick={() =>
            setFilter({ ...filter, reviewOnly: !filter.reviewOnly })
          }
        >
          Review later
        </Button>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {questions.length === 0
            ? "No questions yet. Add one, or add starter questions from a skill."
            : "No questions match your filters."}
        </p>
      ) : (
        <>
          <Button
            type="button"
            className="self-start"
            onClick={() => setSession(visible.map((q) => q.id))}
          >
            Practice these ({visible.length})
          </Button>
          <QuestionList questions={visible} />
        </>
      )}
    </div>
  );
}

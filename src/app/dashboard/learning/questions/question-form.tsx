"use client";

import Link from "next/link";
import { useActionState, useId } from "react";

import {
  submitQuestion,
  type QuestionFormState,
  type QuestionValues,
} from "@/app/dashboard/learning/questions/actions";
import { SelectField } from "@/components/select-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONFIDENCE_LABELS } from "@/lib/progress";
import {
  DIFFICULTY_LABELS,
  PRACTICE_STATUS_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/validators/question";

export function QuestionForm({
  id,
  links,
  initialValues = {},
}: {
  id: string | null;
  links: Record<string, string>;
  initialValues?: QuestionValues;
}) {
  const [state, formAction, pending] = useActionState<
    QuestionFormState,
    FormData
  >(submitQuestion.bind(null, id), {});
  const values = state.values ?? initialValues;
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const prefix = useId();

  const text = (
    name: "text" | "answer" | "reference",
    label: string,
    rows: number,
    maxLength: number,
  ) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${prefix}${name}`}>{label}</Label>
      <Textarea
        id={`${prefix}${name}`}
        name={name}
        defaultValue={values[name]}
        rows={rows}
        maxLength={maxLength}
        required={name === "text"}
      />
    </div>
  );
  const select = (
    name: "link" | "type" | "difficulty" | "status" | "confidence",
    label: string,
    options: Record<string, string>,
    fallback: string,
    placeholder?: string,
  ) => (
    <SelectField
      id={`${prefix}${name}`}
      name={name}
      label={label}
      options={options}
      initial={values[name] || fallback}
      placeholder={placeholder}
    />
  );

  return (
    // Remount after a failed save so the fields show what was submitted.
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="flex flex-col gap-4"
    >
      {text("text", "Question", 3, 2000)}
      {select(
        "link",
        "About",
        { "": "Nothing in particular", ...links },
        "",
        "Nothing in particular",
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {select("type", "Type", QUESTION_TYPE_LABELS, "TECHNICAL")}
        {select("difficulty", "Difficulty", DIFFICULTY_LABELS, "MEDIUM")}
        {select("status", "Practice status", PRACTICE_STATUS_LABELS, "NOT_PRACTICED")}
        {select("confidence", "Confidence", CONFIDENCE_LABELS, "", "Not rated")}
      </div>
      {text("answer", "Your answer", 8, 10000)}
      {text("reference", "Reference answer or explanation", 6, 10000)}
      <Label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="reviewLater"
          defaultChecked={values.reviewLater === "on"}
        />
        Review later
      </Label>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Link
          href="/dashboard/learning/questions"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

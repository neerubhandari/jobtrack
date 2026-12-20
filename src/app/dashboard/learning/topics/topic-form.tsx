"use client";

import Link from "next/link";
import { useActionState, useId } from "react";

import {
  saveTopic,
  type TopicFormState,
  type TopicFormValues,
  type TopicTarget,
} from "@/app/dashboard/learning/topics/actions";
import { SelectField } from "@/components/select-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CONFIDENCE_LABELS } from "@/lib/progress";
import { SKILL_STATUS_LABELS } from "@/lib/validators/skill";

export function TopicForm({
  target,
  cancelHref,
  initialValues = {},
}: {
  target: TopicTarget;
  cancelHref: string;
  initialValues?: TopicFormValues;
}) {
  const [state, formAction, pending] = useActionState<TopicFormState, FormData>(
    saveTopic.bind(null, target),
    {},
  );
  const values = state.values ?? initialValues;
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const prefix = useId();

  const date = (name: "lastStudiedAt" | "nextReviewAt", label: string) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${prefix}${name}`}>{label}</Label>
      <Input
        id={`${prefix}${name}`}
        name={name}
        type="date"
        defaultValue={values[name]}
      />
    </div>
  );
  const text = (
    name: "description" | "notes" | "exercises",
    label: string,
    maxLength: number,
  ) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${prefix}${name}`}>{label}</Label>
      <Textarea
        id={`${prefix}${name}`}
        name={name}
        defaultValue={values[name]}
        maxLength={maxLength}
        rows={4}
      />
    </div>
  );

  return (
    // Remount after a failed save so the fields show what was submitted.
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}name`}>Name</Label>
        <Input
          id={`${prefix}name`}
          name="name"
          defaultValue={values.name}
          maxLength={100}
          required
        />
      </div>
      <SelectField
        id={`${prefix}status`}
        name="status"
        label="Status"
        options={SKILL_STATUS_LABELS}
        initial={values.status || "TO_LEARN"}
      />
      <SelectField
        id={`${prefix}confidence`}
        name="confidence"
        label="Confidence"
        options={CONFIDENCE_LABELS}
        initial={values.confidence}
        placeholder="Not rated"
      />
      {date("lastStudiedAt", "Last studied")}
      {date("nextReviewAt", "Next revision")}
      {text("description", "Description", 500)}
      {text("notes", "Notes", 5000)}
      {text("exercises", "Practical exercises", 5000)}
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Link href={cancelHref} className={buttonVariants({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState, useId } from "react";

import {
  submitInterview,
  type InterviewFormState,
  type InterviewValues,
} from "@/app/dashboard/interviews/actions";
import { SelectField } from "@/components/select-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  INTERVIEW_OUTCOME_LABELS,
  INTERVIEW_STATUS_LABELS,
  INTERVIEW_TYPE_LABELS,
} from "@/lib/validators/interview";

export function InterviewForm({
  id,
  applications,
  initialValues = {},
}: {
  id: string | null;
  applications: Record<string, string>;
  initialValues?: InterviewValues;
}) {
  const [state, formAction, pending] = useActionState<
    InterviewFormState,
    FormData
  >(submitInterview.bind(null, id), {});
  const values = state.values ?? initialValues;
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const prefix = useId();

  const select = (
    name: "applicationId" | "type" | "status" | "outcome",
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
  const text = (name: "notes" | "feedback", label: string) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${prefix}${name}`}>{label}</Label>
      <Textarea
        id={`${prefix}${name}`}
        name={name}
        defaultValue={values[name]}
        rows={4}
        maxLength={10000}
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
      {select("applicationId", "Application", applications, "", "Choose an application")}
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}scheduledAt`}>Date and time</Label>
        <Input
          id={`${prefix}scheduledAt`}
          name="scheduledAt"
          type="datetime-local"
          defaultValue={values.scheduledAt}
          required
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {select("type", "Type", INTERVIEW_TYPE_LABELS, "TECHNICAL")}
        {select("status", "Status", INTERVIEW_STATUS_LABELS, "SCHEDULED")}
      </div>
      {text("notes", "Notes")}
      {id !== null && (
        <>
          {select("outcome", "Outcome", INTERVIEW_OUTCOME_LABELS, "PENDING")}
          {text("feedback", "Feedback")}
        </>
      )}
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
          href="/dashboard/interviews"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

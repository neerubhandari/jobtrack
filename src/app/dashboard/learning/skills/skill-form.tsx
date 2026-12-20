"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";

import {
  saveSkill,
  type SkillFormState,
  type SkillFormValues,
} from "@/app/dashboard/learning/skills/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORY_LABELS,
  CONFIDENCE_VALUES,
  SKILL_LEVEL_LABELS,
  SKILL_STATUS_LABELS,
} from "@/lib/validators/skill";

const CONFIDENCE_LABELS = Object.fromEntries(
  CONFIDENCE_VALUES.map((value) => [value, `${value} of 5`]),
);

export function SkillForm({
  id,
  initialValues = {},
}: {
  id: string | null;
  initialValues?: SkillFormValues;
}) {
  const [state, formAction, pending] = useActionState<SkillFormState, FormData>(
    saveSkill.bind(null, id),
    {},
  );
  const values = state.values ?? initialValues;
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const prefix = useId();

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
        id={`${prefix}category`}
        name="category"
        label="Category"
        options={CATEGORY_LABELS}
        initial={values.category}
        placeholder="Choose a category"
      />
      <SelectField
        id={`${prefix}status`}
        name="status"
        label="Status"
        options={SKILL_STATUS_LABELS}
        initial={values.status || "TO_LEARN"}
      />
      <SelectField
        id={`${prefix}level`}
        name="level"
        label="Level"
        options={SKILL_LEVEL_LABELS}
        initial={values.level || "BEGINNER"}
      />
      <SelectField
        id={`${prefix}confidence`}
        name="confidence"
        label="Confidence"
        options={CONFIDENCE_LABELS}
        initial={values.confidence}
        placeholder="Not rated"
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}lastStudiedAt`}>Last studied</Label>
        <Input
          id={`${prefix}lastStudiedAt`}
          name="lastStudiedAt"
          type="date"
          defaultValue={values.lastStudiedAt}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}description`}>Description</Label>
        <Textarea
          id={`${prefix}description`}
          name="description"
          defaultValue={values.description}
          maxLength={500}
          rows={3}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}notes`}>Notes</Label>
        <Textarea
          id={`${prefix}notes`}
          name="notes"
          defaultValue={values.notes}
          maxLength={5000}
          rows={6}
        />
      </div>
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
          href="/dashboard/learning/skills"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

function SelectField({
  id,
  name,
  label,
  options,
  initial,
  placeholder,
}: {
  id: string;
  name: string;
  label: string;
  options: Record<string, string>;
  initial?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState(initial ?? "");

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        name={name}
        items={options}
        value={value || null}
        onValueChange={(next) => setValue(next ?? "")}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([key, text]) => (
            <SelectItem key={key} value={key}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

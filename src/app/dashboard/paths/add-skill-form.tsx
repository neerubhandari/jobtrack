"use client";

import { useActionState, useId } from "react";

import { addSkill } from "@/app/dashboard/paths/actions";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { PRIORITY_LABELS } from "@/lib/validators/path";

export function AddSkillForm({
  pathId,
  skills,
  stages,
}: {
  pathId: string;
  skills: Record<string, string>;
  stages: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(
    addSkill.bind(null, pathId),
    {},
  );
  const prefix = useId();

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <SelectField
          id={`${prefix}skill`}
          name="skillId"
          label="Skill"
          options={skills}
          placeholder="Choose a skill"
        />
        <SelectField
          id={`${prefix}stage`}
          name="stageId"
          label="Stage"
          options={stages}
          placeholder="Choose a stage"
        />
        <SelectField
          id={`${prefix}priority`}
          name="priority"
          label="Priority"
          options={PRIORITY_LABELS}
          initial="MEDIUM"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          Add to path
        </Button>
        <span role="status" className="text-sm">
          {state.message}
        </span>
      </div>
    </form>
  );
}

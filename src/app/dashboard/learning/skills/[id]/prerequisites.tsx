"use client";

import Link from "next/link";
import { useActionState, useId } from "react";

import { requireSkill, unrequireSkill } from "@/app/dashboard/paths/actions";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";

export function Prerequisites({
  skillId,
  required,
  options,
}: {
  skillId: string;
  required: { id: string; name: string }[];
  options: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(
    requireSkill.bind(null, skillId),
    {},
  );
  const prefix = useId();

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">Prerequisites</h2>
      {required.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing to learn first.</p>
      ) : (
        <ul aria-label="Prerequisites" className="flex flex-wrap gap-2">
          {required.map((skill) => (
            <li
              key={skill.id}
              className="flex items-center gap-2 rounded-lg border bg-card py-1 pr-1 pl-3 text-sm"
            >
              <Link
                href={`/dashboard/learning/skills/${skill.id}`}
                className="hover:underline"
              >
                {skill.name}
              </Link>
              <form action={unrequireSkill.bind(null, skillId, skill.id)}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove prerequisite ${skill.name}`}
                >
                  Remove
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={formAction} className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-64">
          <SelectField
            id={`${prefix}prerequisite`}
            name="prerequisiteId"
            label="Learn first"
            options={options}
            placeholder="Choose a skill"
          />
        </div>
        <Button type="submit" variant="outline" disabled={pending}>
          Add prerequisite
        </Button>
        <span role="status" className="text-sm">
          {state.message}
        </span>
      </form>
    </section>
  );
}

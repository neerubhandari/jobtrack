"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { changeSkill, removeSkill } from "@/app/dashboard/paths/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PathView } from "@/lib/path-view";
import { SKILL_STATUS_STYLES } from "@/lib/skill-filters";
import { PRIORITY_LABELS } from "@/lib/validators/path";
import { SKILL_STATUS_LABELS } from "@/lib/validators/skill";

export function PathSkillRow({
  pathId,
  stageId,
  stages,
  skill,
}: {
  pathId: string;
  stageId: string;
  stages: Record<string, string>;
  skill: PathView["stages"][number]["skills"][number];
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function save(change: { stageId?: string; priority?: string }) {
    startTransition(async () => {
      const result = await changeSkill({
        pathId,
        skillId: skill.id,
        stageId,
        priority: skill.priority,
        ...change,
      });
      setError(result.error);
    });
  }

  const select = (
    label: string,
    options: Record<string, string>,
    value: string,
    onChange: (value: string) => void,
    className: string,
  ) => (
    <Select
      items={options}
      value={value}
      disabled={pending}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger
        size="sm"
        aria-label={`${label} of ${skill.name}`}
        className={className}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(options).map(([key, text]) => (
          <SelectItem key={key} value={key}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <Link
            href={`/dashboard/learning/skills/${skill.id}`}
            className="font-medium break-words hover:underline"
          >
            {skill.name}
          </Link>
          <Badge className={SKILL_STATUS_STYLES[skill.status]}>
            {SKILL_STATUS_LABELS[skill.status]}
          </Badge>
        </p>
        <p className="text-xs text-muted-foreground">
          {skill.progress}% complete
          {skill.needs.length > 0 && ` · Learn first: ${skill.needs.join(", ")}`}
        </p>
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {select(
          "Priority",
          PRIORITY_LABELS,
          skill.priority,
          (priority) => save({ priority }),
          "w-28",
        )}
        {select(
          "Stage",
          stages,
          stageId,
          (next) => save({ stageId: next }),
          "w-48",
        )}
        <form action={removeSkill.bind(null, pathId, skill.id)}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            aria-label={`Remove ${skill.name} from this path`}
          >
            Remove
          </Button>
        </form>
      </div>
    </li>
  );
}

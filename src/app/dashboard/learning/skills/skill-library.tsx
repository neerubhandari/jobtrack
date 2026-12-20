"use client";

import Link from "next/link";
import { useState } from "react";

import { removeSkill } from "@/app/dashboard/learning/skills/actions";
import { DeleteButton } from "@/components/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { filterSkills, SKILL_STATUS_STYLES } from "@/lib/skill-filters";
import { cn } from "@/lib/utils";
import {
  CATEGORY_LABELS,
  SKILL_CATEGORIES,
  SKILL_LEVEL_LABELS,
  SKILL_STATUS_LABELS,
  SKILL_STATUSES,
  type SkillCategoryValue,
  type SkillLevelValue,
  type SkillStatusValue,
} from "@/lib/validators/skill";

type SkillCard = {
  id: string;
  name: string;
  category: SkillCategoryValue;
  status: SkillStatusValue;
  level: SkillLevelValue;
  confidence: number | null;
  description: string | null;
  progress: number;
  topicCount: number;
  lastStudied: string;
};

const CATEGORY_OPTIONS = { ALL: "All categories", ...CATEGORY_LABELS };

export function SkillLibrary({ skills }: { skills: SkillCard[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SkillCategoryValue | "ALL">("ALL");
  const [status, setStatus] = useState<SkillStatusValue | "ALL">("ALL");
  const visible = filterSkills(skills, query, category, status);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search skills"
          placeholder="Search skills…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full sm:w-60"
        />
        <Select
          items={CATEGORY_OPTIONS}
          value={category}
          onValueChange={(value) => setCategory(value ?? "ALL")}
        >
          <SelectTrigger aria-label="Category" className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(["ALL", ...SKILL_CATEGORIES] as const).map((value) => (
              <SelectItem key={value} value={value}>
                {CATEGORY_OPTIONS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div
          role="group"
          aria-label="Filter by status"
          className="flex flex-wrap gap-1"
        >
          {(["ALL", ...SKILL_STATUSES] as const).map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={status === value ? "default" : "outline"}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
            >
              {value === "ALL" ? "All" : SKILL_STATUS_LABELS[value]}
            </Button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {skills.length === 0
            ? "No skills yet. Add one, or start from a list above."
            : "No skills match your search."}
        </p>
      ) : (
        <ul
          aria-label="Skills"
          className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3"
        >
          {visible.map((skill) => (
            <li key={skill.id} className="min-w-0">
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="min-w-0 font-semibold break-words">
                      <Link
                        href={`/dashboard/learning/skills/${skill.id}`}
                        className="hover:underline"
                      >
                        {skill.name}
                      </Link>
                    </h2>
                    <Badge className={SKILL_STATUS_STYLES[skill.status]}>
                      {SKILL_STATUS_LABELS[skill.status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_LABELS[skill.category]} ·{" "}
                    {SKILL_LEVEL_LABELS[skill.level]}
                  </p>
                  {skill.description && (
                    <p className="line-clamp-2 text-sm">{skill.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Confidence:{" "}
                    {skill.confidence ? `${skill.confidence} of 5` : "not rated"}
                    {" · "}Last studied: {skill.lastStudied}
                  </p>
                  <div className="mt-auto flex flex-col gap-1 pt-1">
                    <Progress
                      value={skill.progress}
                      aria-label={`${skill.name} progress`}
                    />
                    <p className="text-xs text-muted-foreground">
                      {skill.progress}% · {skill.topicCount}{" "}
                      {skill.topicCount === 1 ? "topic" : "topics"}
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Link
                      href={`/dashboard/learning/skills/${skill.id}/edit`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                      )}
                    >
                      Edit
                    </Link>
                    <DeleteButton
                      action={removeSkill.bind(null, skill.id)}
                      title="Delete this skill?"
                      label={skill.name}
                    />
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";

import {
  TopicList,
  type TopicRow,
} from "@/app/dashboard/learning/topics/topic-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  SKILL_STATUS_LABELS,
  SKILL_STATUSES,
  type SkillStatusValue,
} from "@/lib/validators/skill";

/** Every topic, with search, status and revision filters. */
export function TopicBrowser({ topics }: { topics: TopicRow[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SkillStatusValue | "ALL">("ALL");
  const [dueOnly, setDueOnly] = useState(false);
  const needle = query.trim().toLowerCase();
  const visible = topics.filter(
    (topic) =>
      (status === "ALL" || topic.status === status) &&
      (!dueOnly || topic.due) &&
      `${topic.name} ${topic.skillName}`.toLowerCase().includes(needle),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          aria-label="Search topics"
          placeholder="Search topic or skill…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full sm:w-60"
        />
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
        <Button
          type="button"
          size="sm"
          variant={dueOnly ? "default" : "outline"}
          aria-pressed={dueOnly}
          onClick={() => setDueOnly(!dueOnly)}
        >
          Due for revision
        </Button>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {topics.length === 0
            ? "No topics yet. Open a skill to add some."
            : "No topics match your search."}
        </p>
      ) : (
        <TopicList topics={visible} />
      )}
    </div>
  );
}

"use client";

import Link from "next/link";

import { removeTopic } from "@/app/dashboard/learning/topics/actions";
import { DeleteButton } from "@/components/delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SKILL_STATUS_STYLES } from "@/lib/skill-filters";
import { cn } from "@/lib/utils";
import {
  SKILL_STATUS_LABELS,
  type SkillStatusValue,
} from "@/lib/validators/skill";

export type TopicRow = {
  id: string;
  name: string;
  skillName?: string;
  status: SkillStatusValue;
  confidence: number | null;
  nextReview: string;
  due: boolean;
};

export function TopicList({ topics }: { topics: TopicRow[] }) {
  return (
    <ul aria-label="Topics" className="flex flex-col gap-2">
      {topics.map((topic) => (
        <li
          key={topic.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3"
        >
          <div className="min-w-0">
            <p className="font-medium break-words">{topic.name}</p>
            <p className="text-xs text-muted-foreground">
              {topic.skillName && `${topic.skillName} · `}
              Confidence:{" "}
              {topic.confidence ? `${topic.confidence} of 5` : "not rated"}
              {" · "}Next revision: {topic.nextReview}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {topic.due && (
              <Badge className="bg-amber-100 text-amber-800">
                Due for revision
              </Badge>
            )}
            <Badge className={SKILL_STATUS_STYLES[topic.status]}>
              {SKILL_STATUS_LABELS[topic.status]}
            </Badge>
            <Link
              href={`/dashboard/learning/topics/${topic.id}/edit`}
              aria-label={`Edit ${topic.name}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Edit
            </Link>
            <DeleteButton
              action={removeTopic.bind(null, topic.id)}
              title="Delete this topic?"
              label={topic.name}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

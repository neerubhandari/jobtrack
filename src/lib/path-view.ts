import { skillProgress } from "@/lib/progress";
import { summarisePath } from "@/lib/roadmap";
import { PATH_LABELS, type PathKindValue, type PriorityValue } from "@/lib/validators/path";
import type { SkillStatusValue } from "@/lib/validators/skill";

type SkillRecord = {
  id: string;
  name: string;
  status: SkillStatusValue;
  topics: { status: SkillStatusValue }[];
};

/** Turns a stored path into what the pages show. */
export function toPathView(path: {
  id: string;
  kind: PathKindValue;
  stages: {
    id: string;
    name: string;
    skills: {
      priority: PriorityValue;
      skill: SkillRecord & { prerequisites: { prerequisite: SkillRecord }[] };
    }[];
  }[];
}) {
  const progressOf = (skill: SkillRecord) =>
    skillProgress(skill.status, skill.topics);
  const stages = path.stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    skills: stage.skills.map(({ priority, skill }) => ({
      id: skill.id,
      name: skill.name,
      status: skill.status,
      priority,
      progress: progressOf(skill),
      // Advice only: nothing is blocked.
      needs: skill.prerequisites
        .filter(({ prerequisite }) => progressOf(prerequisite) < 100)
        .map(({ prerequisite }) => prerequisite.name),
    })),
  }));

  return {
    id: path.id,
    name: PATH_LABELS[path.kind],
    kind: path.kind,
    stages,
    ...summarisePath(stages),
  };
}

export type PathView = ReturnType<typeof toPathView>;

import type { PriorityValue } from "@/lib/validators/path";

// Pure helpers. Safe to use in the browser.

type Edge = { skillId: string; prerequisiteId: string };

/** True when requiring this prerequisite would make a skill depend on itself. */
export function createsCycle(
  edges: Edge[],
  skillId: string,
  prerequisiteId: string,
) {
  const seen = new Set<string>();
  const queue = [prerequisiteId];
  while (queue.length > 0) {
    const current = queue.pop()!;
    if (current === skillId) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const edge of edges) {
      if (edge.skillId === current) queue.push(edge.prerequisiteId);
    }
  }
  return false;
}

/** Summarises a path from its stages, in order. */
export function summarisePath(
  stages: {
    name: string;
    skills: { progress: number; priority: PriorityValue }[];
  }[],
) {
  const skills = stages.flatMap((stage) => stage.skills);
  const high = skills.filter((skill) => skill.priority === "HIGH");
  // The first stage with something left to do.
  const current = stages.findIndex((stage) =>
    stage.skills.some((skill) => skill.progress < 100),
  );

  return {
    progress: skills.length
      ? Math.round(
          skills.reduce((sum, skill) => sum + skill.progress, 0) /
            skills.length,
        )
      : 0,
    highReady: high.filter((skill) => skill.progress === 100).length,
    highTotal: high.length,
    currentStage: current === -1 ? null : stages[current].name,
    stageNumber: current + 1,
  };
}

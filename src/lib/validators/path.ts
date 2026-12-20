import { z } from "zod";

// Each list must match its enum in prisma/schema.prisma.
export const PATH_KINDS = ["FRONTEND_FULL_STACK", "AI_ENGINEERING"] as const;

export type PathKindValue = (typeof PATH_KINDS)[number];

export const PATH_LABELS: Record<PathKindValue, string> = {
  FRONTEND_FULL_STACK: "Frontend / Full Stack",
  AI_ENGINEERING: "AI Engineering",
};

export const PRIORITIES = ["HIGH", "MEDIUM", "LOW"] as const;

export type PriorityValue = (typeof PRIORITIES)[number];

export const PRIORITY_LABELS: Record<PriorityValue, string> = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const MAX_PREREQUISITES = 20;

export const pathIdSchema = z.uuid();

export const pathKindSchema = z.enum(PATH_KINDS);

export const pathSkillSchema = z.object({
  pathId: z.uuid(),
  stageId: z.uuid("Choose a stage"),
  skillId: z.uuid("Choose a skill"),
  priority: z.enum(PRIORITIES, { error: "Choose a priority" }),
});

export type PathSkillInput = z.infer<typeof pathSkillSchema>;

export const prerequisiteSchema = z.object({
  skillId: z.uuid(),
  prerequisiteId: z.uuid("Choose a skill"),
});

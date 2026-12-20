import { z } from "zod";

import {
  optionalConfidence,
  optionalDate,
  optionalText,
  toNameKey,
} from "@/lib/validators/fields";

// Each list must match its enum in prisma/schema.prisma.
export const SKILL_CATEGORIES = [
  "FRONTEND",
  "BACKEND",
  "FUNDAMENTALS",
  "DATABASES",
  "TESTING",
  "DEVOPS",
  "CLOUD",
  "AI",
  "SYSTEM_DESIGN",
] as const;

export type SkillCategoryValue = (typeof SKILL_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<SkillCategoryValue, string> = {
  FRONTEND: "Frontend Development",
  BACKEND: "Backend Development",
  FUNDAMENTALS: "Programming Fundamentals",
  DATABASES: "Databases",
  TESTING: "Testing",
  DEVOPS: "DevOps",
  CLOUD: "Cloud",
  AI: "AI and LLMs",
  SYSTEM_DESIGN: "System Design",
};

export const SKILL_STATUSES = [
  "TO_LEARN",
  "LEARNING",
  "PRACTICING",
  "READY",
] as const;

export type SkillStatusValue = (typeof SKILL_STATUSES)[number];

export const SKILL_STATUS_LABELS: Record<SkillStatusValue, string> = {
  TO_LEARN: "To learn",
  LEARNING: "Learning",
  PRACTICING: "Practicing",
  READY: "Ready",
};

export const SKILL_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export type SkillLevelValue = (typeof SKILL_LEVELS)[number];

export const SKILL_LEVEL_LABELS: Record<SkillLevelValue, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export const STARTER_ROLES = ["FRONTEND", "BACKEND", "FULL_STACK"] as const;

export type StarterRole = (typeof STARTER_ROLES)[number];

export const STARTER_ROLE_LABELS: Record<StarterRole, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  FULL_STACK: "Full Stack",
};

/** Keeps one account, including a demo one, from growing without limit. */
export const MAX_SKILLS = 200;

export { CONFIDENCE_VALUES } from "@/lib/validators/fields";
export const skillNameKey = toNameKey;

export const skillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  category: z.enum(SKILL_CATEGORIES, { error: "Choose a category" }),
  status: z.enum(SKILL_STATUSES).default("TO_LEARN"),
  level: z.enum(SKILL_LEVELS).default("BEGINNER"),
  confidence: optionalConfidence,
  description: optionalText("Description", 500),
  notes: optionalText("Notes", 5000),
  lastStudiedAt: optionalDate,
});

export type SkillInput = z.infer<typeof skillSchema>;

export const skillIdSchema = z.uuid();

export const starterRoleSchema = z.enum(STARTER_ROLES);

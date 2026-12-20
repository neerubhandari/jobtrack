import { z } from "zod";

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

export const CONFIDENCE_VALUES = ["1", "2", "3", "4", "5"] as const;

export const STARTER_ROLES = ["FRONTEND", "BACKEND", "FULL_STACK"] as const;

export type StarterRole = (typeof STARTER_ROLES)[number];

export const STARTER_ROLE_LABELS: Record<StarterRole, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  FULL_STACK: "Full Stack",
};

/** Keeps one account, including a demo one, from growing without limit. */
export const MAX_SKILLS = 200;

/** Compares names without regard to case or extra spaces. */
export const skillNameKey = (name: string) =>
  name.trim().replace(/\s+/g, " ").toLowerCase();

// Empty or missing form fields are stored as null.
const blankToNull = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    schema.nullable(),
  );

const optionalText = (label: string, max: number) =>
  blankToNull(
    z
      .string()
      .trim()
      .max(max, `${label} must be ${max} characters or fewer`),
  );

export const skillSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),
  category: z.enum(SKILL_CATEGORIES, { error: "Choose a category" }),
  status: z.enum(SKILL_STATUSES).default("TO_LEARN"),
  level: z.enum(SKILL_LEVELS).default("BEGINNER"),
  confidence: blankToNull(z.enum(CONFIDENCE_VALUES).transform(Number)),
  description: optionalText("Description", 500),
  notes: optionalText("Notes", 5000),
  lastStudiedAt: blankToNull(
    z.iso
      .date("Enter a valid date")
      .transform((day) => new Date(`${day}T00:00:00Z`)),
  ),
});

export type SkillInput = z.infer<typeof skillSchema>;

export const skillIdSchema = z.uuid();

export const starterRoleSchema = z.enum(STARTER_ROLES);

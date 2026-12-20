import type {
  SkillCategoryValue,
  SkillStatusValue,
} from "@/lib/validators/skill";

// Pure helpers. Safe to use in the browser.

export function filterSkills<
  T extends {
    name: string;
    category: SkillCategoryValue;
    status: SkillStatusValue;
  },
>(
  skills: T[],
  query: string,
  category: SkillCategoryValue | "ALL",
  status: SkillStatusValue | "ALL",
) {
  const needle = query.trim().toLowerCase();
  return skills.filter(
    (skill) =>
      (category === "ALL" || skill.category === category) &&
      (status === "ALL" || skill.status === status) &&
      skill.name.toLowerCase().includes(needle),
  );
}

export const SKILL_STATUS_STYLES: Record<SkillStatusValue, string> = {
  TO_LEARN: "bg-zinc-100 text-zinc-700",
  LEARNING: "bg-blue-100 text-blue-800",
  PRACTICING: "bg-violet-100 text-violet-800",
  READY: "bg-emerald-100 text-emerald-800",
};

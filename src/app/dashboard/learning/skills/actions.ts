"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addStarterSkills,
  createSkill,
  deleteSkill,
  updateSkill,
  type SaveResult,
} from "@/lib/skills";
import {
  MAX_SKILLS,
  skillSchema,
  starterRoleSchema,
} from "@/lib/validators/skill";

const FIELDS = [
  "name",
  "category",
  "status",
  "level",
  "confidence",
  "description",
  "notes",
  "lastStudiedAt",
] as const;

export type SkillFormValues = Partial<Record<(typeof FIELDS)[number], string>>;

export type SkillFormState = {
  error?: string;
  values?: SkillFormValues;
  attempt?: number;
};

const ERRORS: Record<Exclude<SaveResult, "saved">, string> = {
  duplicate: "You already have a skill with this name",
  full: `You can have up to ${MAX_SKILLS} skills`,
  missing: "Skill not found",
};

const SKILLS_PATH = "/dashboard/learning/skills";

/** Creates a skill, or updates one when an id is bound. */
export async function saveSkill(
  id: string | null,
  state: SkillFormState,
  formData: FormData,
): Promise<SkillFormState> {
  const values: SkillFormValues = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
  );
  const failed = (error: string) => ({
    error,
    values,
    attempt: (state.attempt ?? 0) + 1,
  });

  const parsed = skillSchema.safeParse(values);
  if (!parsed.success) return failed(parsed.error.issues[0].message);

  const result =
    id === null
      ? await createSkill(parsed.data)
      : await updateSkill(id, parsed.data);
  if (result !== "saved") return failed(ERRORS[result]);

  revalidatePath("/dashboard", "layout");
  redirect(SKILLS_PATH);
}

export async function removeSkill(id: string) {
  await deleteSkill(id);
  revalidatePath("/dashboard", "layout");
}

export async function addStarters(
  _state: { message?: string },
  formData: FormData,
): Promise<{ message?: string }> {
  const role = starterRoleSchema.safeParse(formData.get("role"));
  if (!role.success) return { message: "Choose a starter list" };

  const count = await addStarterSkills(role.data);
  revalidatePath("/dashboard", "layout");
  return {
    message: count
      ? `Added ${count} ${count === 1 ? "skill" : "skills"}.`
      : "No new skills to add.",
  };
}

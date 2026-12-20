"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addPath,
  addPrerequisite,
  addSkillToPath,
  deletePath,
  removePrerequisite,
  removeSkillFromPath,
  updatePathSkill,
} from "@/lib/paths";
import {
  MAX_PREREQUISITES,
  pathKindSchema,
  pathSkillSchema,
  prerequisiteSchema,
} from "@/lib/validators/path";
import { MAX_SKILLS } from "@/lib/validators/skill";

export type MessageState = { message?: string };

const refresh = () => revalidatePath("/dashboard", "layout");

export async function createPath(
  _state: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const kind = pathKindSchema.safeParse(formData.get("kind"));
  if (!kind.success) return { message: "Choose a path" };

  const result = await addPath(kind.data);
  refresh();
  if (result === "full") {
    return { message: `This would pass the limit of ${MAX_SKILLS} skills.` };
  }
  return {};
}

export async function removePath(id: string) {
  await deletePath(id);
  refresh();
  redirect("/dashboard/paths");
}

export async function addSkill(
  pathId: string,
  _state: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const parsed = pathSkillSchema.safeParse({
    pathId,
    stageId: formData.get("stageId"),
    skillId: formData.get("skillId"),
    priority: formData.get("priority"),
  });
  if (!parsed.success) return { message: parsed.error.issues[0].message };

  const result = await addSkillToPath(parsed.data);
  refresh();
  return {
    message: {
      saved: "Skill added.",
      duplicate: "That skill is already in this path.",
      missing: "Skill or stage not found.",
    }[result],
  };
}

export async function changeSkill(input: {
  pathId: string;
  skillId: string;
  stageId: string;
  priority: string;
}): Promise<{ error?: string }> {
  const parsed = pathSkillSchema.safeParse(input);
  if (!parsed.success) return { error: "That change is not valid" };
  if (!(await updatePathSkill(parsed.data))) return { error: "Not found" };
  refresh();
  return {};
}

export async function removeSkill(pathId: string, skillId: string) {
  await removeSkillFromPath(pathId, skillId);
  refresh();
}

export async function requireSkill(
  skillId: string,
  _state: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const parsed = prerequisiteSchema.safeParse({
    skillId,
    prerequisiteId: formData.get("prerequisiteId"),
  });
  if (!parsed.success) return { message: parsed.error.issues[0].message };

  const result = await addPrerequisite(
    parsed.data.skillId,
    parsed.data.prerequisiteId,
  );
  refresh();
  return {
    message: {
      saved: "Prerequisite added.",
      cycle: "That would make the two skills depend on each other.",
      full: `A skill can have up to ${MAX_PREREQUISITES} prerequisites.`,
      missing: "Skill not found.",
    }[result],
  };
}

export async function unrequireSkill(skillId: string, prerequisiteId: string) {
  await removePrerequisite(skillId, prerequisiteId);
  refresh();
}

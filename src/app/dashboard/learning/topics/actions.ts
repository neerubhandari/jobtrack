"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addStarterTopics,
  createTopic,
  deleteTopic,
  updateTopic,
  type TopicResult,
} from "@/lib/topics";
import { skillIdSchema } from "@/lib/validators/skill";
import { MAX_TOPICS, topicSchema } from "@/lib/validators/topic";

const FIELDS = [
  "name",
  "status",
  "confidence",
  "description",
  "notes",
  "exercises",
  "lastStudiedAt",
  "nextReviewAt",
] as const;

export type TopicFormValues = Partial<Record<(typeof FIELDS)[number], string>>;

export type TopicFormState = {
  error?: string;
  values?: TopicFormValues;
  attempt?: number;
};

/** Where to save: a new topic under a skill, or an existing one. */
export type TopicTarget = { skillId: string } | { topicId: string };

const ERRORS: Record<Exclude<TopicResult["result"], "saved">, string> = {
  duplicate: "This skill already has a topic with this name",
  full: `You can have up to ${MAX_TOPICS} topics`,
  missing: "Topic or skill not found",
};

export async function saveTopic(
  target: TopicTarget,
  state: TopicFormState,
  formData: FormData,
): Promise<TopicFormState> {
  const values: TopicFormValues = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
  );
  const failed = (error: string) => ({
    error,
    values,
    attempt: (state.attempt ?? 0) + 1,
  });

  const parsed = topicSchema.safeParse(values);
  if (!parsed.success) return failed(parsed.error.issues[0].message);

  const saved =
    "topicId" in target
      ? await updateTopic(target.topicId, parsed.data)
      : await createTopic(target.skillId, parsed.data);
  if (saved.result !== "saved") return failed(ERRORS[saved.result]);

  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/learning/skills/${saved.skillId}`);
}

export async function removeTopic(id: string) {
  await deleteTopic(id);
  revalidatePath("/dashboard", "layout");
}

export async function addStarters(
  skillId: string,
): Promise<{ message?: string }> {
  if (!skillIdSchema.safeParse(skillId).success) return {};
  const count = await addStarterTopics(skillId);
  revalidatePath("/dashboard", "layout");
  return {
    message: count
      ? `Added ${count} ${count === 1 ? "topic" : "topics"}.`
      : "No new topics to add.",
  };
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addStarterQuestions,
  deleteQuestion,
  recordPractice,
  saveQuestion,
} from "@/lib/questions";
import {
  MAX_QUESTIONS,
  practiceSchema,
  questionSchema,
  type PracticeInput,
} from "@/lib/validators/question";
import { skillIdSchema } from "@/lib/validators/skill";

const FIELDS = [
  "text",
  "link",
  "type",
  "difficulty",
  "status",
  "confidence",
  "answer",
  "reference",
  "reviewLater",
] as const;

export type QuestionValues = Partial<Record<(typeof FIELDS)[number], string>>;

export type QuestionFormState = {
  error?: string;
  values?: QuestionValues;
  attempt?: number;
};

const QUESTIONS_PATH = "/dashboard/learning/questions";

export async function submitQuestion(
  id: string | null,
  state: QuestionFormState,
  formData: FormData,
): Promise<QuestionFormState> {
  const values: QuestionValues = Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
  );
  const failed = (error: string) => ({
    error,
    values,
    attempt: (state.attempt ?? 0) + 1,
  });

  const parsed = questionSchema.safeParse(values);
  if (!parsed.success) return failed(parsed.error.issues[0].message);

  const saved = await saveQuestion(id, parsed.data);
  if (saved.result !== "saved") {
    return failed(
      saved.result === "full"
        ? `You can have up to ${MAX_QUESTIONS} questions`
        : "Question, skill or topic not found",
    );
  }
  revalidatePath("/dashboard", "layout");
  redirect(`${QUESTIONS_PATH}/${saved.id}`);
}

export async function savePractice(
  input: PracticeInput,
): Promise<{ error?: string }> {
  const parsed = practiceSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!(await recordPractice(parsed.data))) {
    return { error: "Question not found" };
  }
  revalidatePath("/dashboard", "layout");
  return {};
}

export async function removeQuestion(id: string) {
  await deleteQuestion(id);
  revalidatePath("/dashboard", "layout");
  redirect(QUESTIONS_PATH);
}

export async function addStarters(
  skillId: string,
): Promise<{ message?: string }> {
  if (!skillIdSchema.safeParse(skillId).success) return {};
  const count = await addStarterQuestions(skillId);
  revalidatePath("/dashboard", "layout");
  return {
    message: count
      ? `Added ${count} ${count === 1 ? "question" : "questions"}.`
      : "No new questions to add.",
  };
}

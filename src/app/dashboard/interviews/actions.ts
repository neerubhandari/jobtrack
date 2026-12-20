"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  addChecklistItem,
  addInterviewQuestion,
  attach,
  deleteInterview,
  detach,
  removeChecklistItem,
  saveInterview,
  setChecklistItem,
  type AttachKind,
} from "@/lib/interviews";
import {
  interviewSchema,
  MAX_INTERVIEWS,
} from "@/lib/validators/interview";

const FIELDS = [
  "applicationId",
  "scheduledAt",
  "type",
  "status",
  "outcome",
  "notes",
  "feedback",
] as const;

export type InterviewValues = Partial<Record<(typeof FIELDS)[number], string>>;

export type InterviewFormState = {
  error?: string;
  values?: InterviewValues;
  attempt?: number;
};

const INTERVIEWS_PATH = "/dashboard/interviews";

export async function submitInterview(
  id: string | null,
  state: InterviewFormState,
  formData: FormData,
): Promise<InterviewFormState> {
  // A field the form did not send, such as the outcome of a new interview,
  // is left out so that its default applies.
  const values: InterviewValues = Object.fromEntries(
    FIELDS.flatMap((field) => {
      const value = formData.get(field);
      return value === null ? [] : [[field, String(value)]];
    }),
  );
  const failed = (error: string) => ({
    error,
    values,
    attempt: (state.attempt ?? 0) + 1,
  });

  const parsed = interviewSchema.safeParse(values);
  if (!parsed.success) return failed(parsed.error.issues[0].message);

  const saved = await saveInterview(id, parsed.data);
  if (saved.result !== "saved") {
    return failed(
      saved.result === "full"
        ? `You can have up to ${MAX_INTERVIEWS} interviews`
        : "Application or interview not found",
    );
  }
  revalidatePath("/dashboard", "layout");
  redirect(`${INTERVIEWS_PATH}/${saved.id}`);
}

export async function removeInterview(id: string) {
  await deleteInterview(id);
  revalidatePath("/dashboard", "layout");
  redirect(INTERVIEWS_PATH);
}

const refresh = () => revalidatePath("/dashboard", "layout");

export async function addTask(interviewId: string, formData: FormData) {
  await addChecklistItem(interviewId, String(formData.get("text") ?? ""));
  refresh();
}

export async function toggleTask(
  interviewId: string,
  itemId: string,
  done: boolean,
) {
  await setChecklistItem(interviewId, itemId, done);
  refresh();
}

export async function removeTask(interviewId: string, itemId: string) {
  await removeChecklistItem(interviewId, itemId);
  refresh();
}

export async function attachItem(
  interviewId: string,
  kind: AttachKind,
  formData: FormData,
) {
  await attach(interviewId, kind, String(formData.get("target") ?? ""));
  refresh();
}

export async function detachItem(
  interviewId: string,
  kind: AttachKind,
  targetId: string,
) {
  await detach(interviewId, kind, targetId);
  refresh();
}

export async function writeQuestion(interviewId: string, formData: FormData) {
  await addInterviewQuestion(interviewId, String(formData.get("text") ?? ""));
  refresh();
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  deleteNote,
  deleteResource,
  saveNote,
  saveResource,
  type SaveResult,
} from "@/lib/notes";
import {
  MAX_NOTES,
  MAX_RESOURCES,
  noteSchema,
  resourceSchema,
} from "@/lib/validators/note";

export type MaterialValues = Partial<
  Record<"title" | "link" | "tags" | "body" | "kind" | "url", string>
>;

export type MaterialFormState = {
  error?: string;
  values?: MaterialValues;
  attempt?: number;
};

const NOTES_PATH = "/dashboard/learning/notes";

const readForm = (formData: FormData, fields: string[]): MaterialValues =>
  Object.fromEntries(
    fields.map((field) => [field, String(formData.get(field) ?? "")]),
  );

const failed = (
  state: MaterialFormState,
  values: MaterialValues,
  error: string,
) => ({ error, values, attempt: (state.attempt ?? 0) + 1 });

const problem = (result: SaveResult["result"], limit: number) =>
  result === "full"
    ? `You have reached the limit of ${limit}`
    : "That note, link, skill or topic was not found";

export async function submitNote(
  id: string | null,
  state: MaterialFormState,
  formData: FormData,
): Promise<MaterialFormState> {
  const values = readForm(formData, ["title", "link", "tags", "body"]);
  const parsed = noteSchema.safeParse(values);
  if (!parsed.success) {
    return failed(state, values, parsed.error.issues[0].message);
  }
  const saved = await saveNote(id, parsed.data);
  if (saved.result !== "saved") {
    return failed(state, values, problem(saved.result, MAX_NOTES));
  }
  revalidatePath("/dashboard", "layout");
  redirect(`${NOTES_PATH}/${saved.id}`);
}

export async function submitResource(
  id: string | null,
  state: MaterialFormState,
  formData: FormData,
): Promise<MaterialFormState> {
  const values = readForm(formData, ["title", "link", "kind", "url"]);
  const parsed = resourceSchema.safeParse(values);
  if (!parsed.success) {
    return failed(state, values, parsed.error.issues[0].message);
  }
  const saved = await saveResource(id, parsed.data);
  if (saved.result !== "saved") {
    return failed(state, values, problem(saved.result, MAX_RESOURCES));
  }
  revalidatePath("/dashboard", "layout");
  redirect(NOTES_PATH);
}

export async function removeNote(id: string) {
  await deleteNote(id);
  revalidatePath("/dashboard", "layout");
  redirect(NOTES_PATH);
}

export async function removeResource(id: string) {
  await deleteResource(id);
  revalidatePath("/dashboard", "layout");
}

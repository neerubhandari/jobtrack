"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/lib/applications";
import { applicationSchema } from "@/lib/validators/application";

export type FormValues = Partial<
  Record<
    "company" | "role" | "status" | "notes" | "jobUrl" | "appliedAt",
    string
  >
>;

export type ApplicationFormState = {
  error?: string;
  values?: FormValues;
  attempt?: number;
};

const FIELDS = [
  "company",
  "role",
  "status",
  "notes",
  "jobUrl",
  "appliedAt",
] as const;

function readForm(formData: FormData): FormValues {
  return Object.fromEntries(
    FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
  );
}

/** Creates an application, or updates one when an id is bound. */
export async function saveApplication(
  id: string | null,
  state: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const values = readForm(formData);
  const failed = (error: string) => ({
    error,
    values,
    attempt: (state.attempt ?? 0) + 1,
  });

  const parsed = applicationSchema.safeParse(values);
  if (!parsed.success) return failed(parsed.error.issues[0].message);

  if (id === null) {
    await createApplication(parsed.data);
  } else if (!(await updateApplication(id, parsed.data))) {
    return failed("Application not found");
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function removeApplication(id: string) {
  await deleteApplication(id);
  revalidatePath("/dashboard");
}

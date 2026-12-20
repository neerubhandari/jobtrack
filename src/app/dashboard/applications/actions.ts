"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import {
  clearFollowUp,
  createApplication,
  deleteApplication,
  moveApplication,
  updateApplication,
} from "@/lib/applications";
import {
  applicationSchema,
  moveApplicationSchema,
} from "@/lib/validators/application";
import { resumeSchema, type ResumeInput } from "@/lib/validators/resume";

export type FormValues = Partial<
  Record<
    (typeof FIELDS)[number],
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
  "location",
  "jobType",
  "salary",
  "contactPerson",
  "recruiterEmail",
  "recruiterPhone",
  "followUpAt",
  "jobDescription",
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

/** The uploaded file, null to remove the stored one, or undefined for neither. */
async function readResume(formData: FormData) {
  const file = formData.get("resume");
  if (!(file instanceof File) || file.size === 0) {
    const remove = formData.get("removeResume") === "on";
    return { resume: remove ? null : undefined };
  }
  // Demo accounts are open to anyone, so they cannot store files.
  if ((await requireUser()).isDemo) {
    return { error: "Uploads are turned off in the demo" };
  }

  const parsed = resumeSchema.safeParse({
    fileName: file.name,
    data: new Uint8Array(await file.arrayBuffer()),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  return { resume: parsed.data as ResumeInput };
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

  const { resume, error } = await readResume(formData);
  if (error) return failed(error);

  if (id === null) {
    await createApplication(parsed.data, resume ?? undefined);
  } else if (!(await updateApplication(id, parsed.data, resume))) {
    return failed("Application not found");
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/applications");
}

export async function removeApplication(id: string) {
  await deleteApplication(id);
  revalidatePath("/dashboard", "layout");
}

/** Saves a card dragged to another column. */
export async function moveCard(
  id: string,
  status: string,
): Promise<{ error?: string }> {
  const parsed = moveApplicationSchema.safeParse({ id, status });
  if (!parsed.success) return { error: "That move is not valid" };

  if (!(await moveApplication(parsed.data.id, parsed.data.status))) {
    return { error: "Application not found" };
  }

  revalidatePath("/dashboard", "layout");
  return {};
}

/** Takes an application off the follow-up list. */
export async function doneFollowUp(id: string) {
  await clearFollowUp(id);
  revalidatePath("/dashboard", "layout");
}

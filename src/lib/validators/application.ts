import { z } from "zod";

// Must match the ApplicationStatus enum in prisma/schema.prisma.
export const APPLICATION_STATUSES = [
  "SAVED",
  "APPLIED",
  "INTERVIEWING",
  "OFFER",
  "REJECTED",
] as const;

export type ApplicationStatusValue = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatusValue, string> = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

const requiredText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(200, `${label} must be 200 characters or fewer`);

// Empty or missing form fields are stored as null.
const blankToNull = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    schema.nullable(),
  );

export const applicationSchema = z.object({
  company: requiredText("Company"),
  role: requiredText("Role"),
  status: z.enum(APPLICATION_STATUSES).default("SAVED"),
  notes: blankToNull(
    z.string().trim().max(5000, "Notes must be 5,000 characters or fewer"),
  ),
  // Only web links, so a javascript: URL can never be saved and clicked.
  jobUrl: blankToNull(
    z
      .string()
      .trim()
      .max(2000, "Job URL is too long")
      .pipe(
        z.url({
          protocol: /^https?$/,
          error: "Job URL must start with http:// or https://",
        }),
      ),
  ),
  appliedAt: blankToNull(
    z.iso
      .date("Enter a valid date")
      .transform((day) => new Date(`${day}T00:00:00Z`)),
  ),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export const applicationIdSchema = z.uuid();

export const moveApplicationSchema = z.object({
  id: applicationIdSchema,
  status: z.enum(APPLICATION_STATUSES),
});

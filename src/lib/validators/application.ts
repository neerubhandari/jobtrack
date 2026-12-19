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
  INTERVIEWING: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

// Must match the JobType enum in prisma/schema.prisma.
export const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "TEMPORARY",
] as const;

export type JobTypeValue = (typeof JOB_TYPES)[number];

export const JOB_TYPE_LABELS: Record<JobTypeValue, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
  TEMPORARY: "Temporary",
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

const optionalText = (label: string, max: number) =>
  blankToNull(
    z
      .string()
      .trim()
      .max(max, `${label} must be ${max} characters or fewer`),
  );

export const applicationSchema = z.object({
  company: requiredText("Company"),
  role: requiredText("Job title"),
  location: optionalText("Location", 200),
  jobType: blankToNull(z.enum(JOB_TYPES)),
  salary: optionalText("Salary", 100),
  contactPerson: optionalText("Contact person", 200),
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

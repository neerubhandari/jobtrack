import { z } from "zod";

import {
  blankToNull,
  optionalDate,
  optionalText,
} from "@/lib/validators/fields";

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

export const MAX_JOB_DESCRIPTION = 20000;

const requiredText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(200, `${label} must be 200 characters or fewer`);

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
  recruiterEmail: blankToNull(
    z
      .string()
      .trim()
      .max(200, "Recruiter email must be 200 characters or fewer")
      .pipe(z.email("Enter a valid recruiter email")),
  ),
  recruiterPhone: blankToNull(
    z
      .string()
      .trim()
      .max(50, "Recruiter phone must be 50 characters or fewer")
      .regex(/^[0-9+()\-.\s]{5,}$/, "Enter a valid phone number"),
  ),
  jobDescription: optionalText("Job description", MAX_JOB_DESCRIPTION),
  followUpAt: optionalDate,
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

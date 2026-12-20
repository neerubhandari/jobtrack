import { z } from "zod";

// Field rules shared by the validators.

// Empty or missing form fields are stored as null.
export const blankToNull = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) =>
      value === undefined || (typeof value === "string" && value.trim() === "")
        ? null
        : value,
    schema.nullable(),
  );

export const optionalText = (label: string, max: number) =>
  blankToNull(
    z
      .string()
      .trim()
      .max(max, `${label} must be ${max} characters or fewer`),
  );

/** A date input's value, stored as midnight UTC. */
export const optionalDate = blankToNull(
  z.iso
    .date("Enter a valid date")
    .transform((day) => new Date(`${day}T00:00:00Z`)),
);

export const CONFIDENCE_VALUES = ["1", "2", "3", "4", "5"] as const;

export const optionalConfidence = blankToNull(
  z.enum(CONFIDENCE_VALUES).transform(Number),
);

/** Compares names without regard to case or extra spaces. */
export const toNameKey = (name: string) =>
  name.trim().replace(/\s+/g, " ").toLowerCase();

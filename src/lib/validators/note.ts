import { z } from "zod";

import { blankToNull } from "@/lib/validators/fields";

// Must match the ResourceKind enum in prisma/schema.prisma.
export const RESOURCE_KINDS = [
  "DOCUMENTATION",
  "VIDEO",
  "TUTORIAL",
  "OTHER",
] as const;

export type ResourceKindValue = (typeof RESOURCE_KINDS)[number];

export const RESOURCE_KIND_LABELS: Record<ResourceKindValue, string> = {
  DOCUMENTATION: "Documentation",
  VIDEO: "Video",
  TUTORIAL: "Tutorial",
  OTHER: "Other",
};

/** Keep one account, including a demo one, from growing without limit. */
export const MAX_NOTES = 500;
export const MAX_RESOURCES = 500;
const MAX_TAGS = 10;

/** "React, hooks ,react" becomes ["react", "hooks"]. */
export const parseTags = (text: string) => [
  ...new Set(
    text
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
  ),
];

/** What a note or link is about: "skill:<id>" or "topic:<id>". */
const link = blankToNull(
  z
    .string()
    .regex(/^(skill|topic):/, "That link is not valid")
    .transform((value) => {
      const [type, id] = value.split(":");
      return { type: type as "skill" | "topic", id };
    })
    .pipe(z.object({ type: z.enum(["skill", "topic"]), id: z.uuid() })),
);

const title = z
  .string()
  .trim()
  .min(1, "Title is required")
  .max(200, "Title must be 200 characters or fewer");

export const noteSchema = z.object({
  title,
  link,
  tags: z
    .string()
    .default("")
    .transform(parseTags)
    .pipe(
      z
        .array(z.string().max(30, "Tags must be 30 characters or fewer"))
        .max(MAX_TAGS, `Use up to ${MAX_TAGS} tags`),
    ),
  body: z
    .string()
    .max(20000, "Note must be 20,000 characters or fewer")
    .default(""),
});

export const resourceSchema = z.object({
  title,
  link,
  kind: z.enum(RESOURCE_KINDS).default("DOCUMENTATION"),
  // Only web links, so a javascript: URL can never be saved and clicked.
  url: z
    .string()
    .trim()
    .max(2000, "URL is too long")
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: "URL must start with http:// or https://",
      }),
    ),
});

export type NoteInput = z.infer<typeof noteSchema>;
export type ResourceInput = z.infer<typeof resourceSchema>;

export const noteIdSchema = z.uuid();

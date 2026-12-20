import { z } from "zod";

import { blankToNull } from "@/lib/validators/fields";

/** What something is about: "skill:<id>" or "topic:<id>". */
export const optionalLink = blankToNull(
  z
    .string()
    .regex(/^(skill|topic):/, "That link is not valid")
    .transform((value) => {
      const [type, id] = value.split(":");
      return { type: type as "skill" | "topic", id };
    })
    .pipe(z.object({ type: z.enum(["skill", "topic"]), id: z.uuid() })),
);

export type LinkInput = z.infer<typeof optionalLink>;

/** The value an "About" dropdown should show for a stored record. */
export const linkValue = (record: {
  skillId: string | null;
  topicId: string | null;
}) =>
  record.topicId
    ? `topic:${record.topicId}`
    : record.skillId
      ? `skill:${record.skillId}`
      : "";

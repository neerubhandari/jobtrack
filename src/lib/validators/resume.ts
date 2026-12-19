import { z } from "zod";

export const MAX_RESUME_BYTES = 2 * 1024 * 1024;

// Each type is checked by its first bytes, not just its name.
export const RESUME_TYPES = {
  pdf: { mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] },
  doc: { mime: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magic: [0x50, 0x4b, 0x03, 0x04],
  },
} as const;

export function resumeType(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();
  return extension && Object.hasOwn(RESUME_TYPES, extension)
    ? RESUME_TYPES[extension as keyof typeof RESUME_TYPES]
    : undefined;
}

export const resumeSchema = z
  .object({
    fileName: z.string().min(1).max(200, "Resume file name is too long"),
    data: z
      .instanceof(Uint8Array)
      .refine((d) => d.length > 0, "Resume file is empty")
      .refine((d) => d.length <= MAX_RESUME_BYTES, "Resume must be 2 MB or less"),
  })
  .refine(
    ({ fileName, data }) =>
      resumeType(fileName)?.magic.every((byte, i) => data[i] === byte),
    "Resume must be a PDF or Word file",
  );

export type ResumeInput = z.infer<typeof resumeSchema>;

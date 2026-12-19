import { describe, expect, it } from "vitest";

import { appliedAgo } from "@/lib/dashboard";
import { MAX_RESUME_BYTES, resumeSchema } from "@/lib/validators/resume";

const pdf = (size = 8) => {
  const data = new Uint8Array(size);
  data.set([0x25, 0x50, 0x44, 0x46].slice(0, size));
  return data;
};
const accepts = (fileName: string, data: Uint8Array) =>
  resumeSchema.safeParse({ fileName, data }).success;

describe("resumeSchema", () => {
  it("accepts a PDF", () => {
    expect(accepts("cv.PDF", pdf())).toBe(true);
  });

  it("rejects other types, renamed files and large files", () => {
    expect(accepts("cv.html", pdf())).toBe(false);
    expect(accepts("cv.pdf", new TextEncoder().encode("<script>"))).toBe(false);
    expect(accepts("cv.pdf", new Uint8Array())).toBe(false);
    expect(accepts("cv.pdf", pdf(MAX_RESUME_BYTES + 1))).toBe(false);
  });
});

describe("appliedAgo", () => {
  const now = new Date("2026-03-10T15:00:00Z");

  it.each([
    [null, "No applied date"],
    ["2026-03-10", "Applied today"],
    ["2026-03-09", "Applied yesterday"],
    ["2026-03-01", "Applied 9 days ago"],
    ["2026-01-05", "Applied 2 months ago"],
    ["2025-03-01", "Applied 1 year ago"],
  ])("describes %s", (day, text) => {
    expect(appliedAgo(day ? new Date(day) : null, now)).toBe(text);
  });
});

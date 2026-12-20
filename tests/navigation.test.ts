import { describe, expect, it } from "vitest";

import { isActivePath } from "@/lib/navigation";

describe("isActivePath", () => {
  it("marks Dashboard only on its own page", () => {
    expect(isActivePath("/dashboard", "/dashboard")).toBe(true);
    expect(isActivePath("/dashboard", "/dashboard/applications")).toBe(false);
  });

  it("marks a section on the pages inside it", () => {
    const href = "/dashboard/applications";
    expect(isActivePath(href, href)).toBe(true);
    expect(isActivePath(href, `${href}/abc/edit`)).toBe(true);
    expect(isActivePath(href, `${href}-archive`)).toBe(false);
  });
});

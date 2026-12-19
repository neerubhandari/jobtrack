import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildDemoApplications, isExpiredDemo } from "@/lib/demo";
import { deleteExpiredDemos } from "@/lib/demo-cleanup";

const mocks = vi.hoisted(() => ({
  listUsers: vi.fn(),
  deleteUser: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ db: { user: { deleteMany: mocks.deleteMany } } }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ auth: { admin: mocks } }),
}));

const now = new Date("2026-03-10T15:00:00Z");
const old = "2026-03-08T00:00:00Z";
const recent = "2026-03-10T10:00:00Z";

describe("demo data", () => {
  it("belongs to the visitor and only dates jobs applied to", () => {
    const rows = buildDemoApplications("visitor", now);
    expect(rows.every((row) => row.userId === "visitor")).toBe(true);
    for (const row of rows) {
      expect(row.appliedAt === null).toBe(row.status === "SAVED");
    }
  });
});

describe("demo cleanup", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.deleteUser.mockResolvedValue({ error: null });
  });

  it("never treats a real account as expired", () => {
    expect(isExpiredDemo({ created_at: old }, now)).toBe(false);
    expect(
      isExpiredDemo({ is_anonymous: false, created_at: old }, now),
    ).toBe(false);
  });

  it("deletes only old anonymous users", async () => {
    mocks.listUsers.mockResolvedValue({
      data: {
        users: [
          { id: "real", is_anonymous: false, created_at: old },
          { id: "new-demo", is_anonymous: true, created_at: recent },
          { id: "old-demo", is_anonymous: true, created_at: old },
        ],
      },
      error: null,
    });

    expect(await deleteExpiredDemos(now)).toBe(1);
    expect(mocks.deleteUser.mock.calls).toEqual([["old-demo"]]);
    expect(mocks.deleteMany.mock.calls).toEqual([
      [{ where: { id: "old-demo", email: { endsWith: "@demo.invalid" } } }],
    ]);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  clip,
  listRecentActivity,
  logActivity,
  MAX_ACTIVITY,
} from "@/lib/activity";

const table = vi.hoisted(() => ({
  create: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ db: { activityEvent: table } }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";

beforeEach(() => {
  vi.resetAllMocks();
  table.count.mockResolvedValue(1);
});

describe("logActivity", () => {
  it("stores the event for the given user", async () => {
    await logActivity("me", "NOTE_ADDED", "Added note: Hooks", ID);
    expect(table.create.mock.calls[0][0].data).toEqual({
      userId: "me",
      kind: "NOTE_ADDED",
      summary: "Added note: Hooks",
      entityId: ID,
    });
    expect(table.deleteMany).not.toHaveBeenCalled();
  });

  it("clips a long summary so the database accepts it", async () => {
    await logActivity("me", "NOTE_ADDED", "x".repeat(1000));
    const { summary } = table.create.mock.calls[0][0].data;
    expect(summary).toHaveLength(300);
    expect(summary.endsWith("…")).toBe(true);
    expect(clip("short")).toBe("short");
  });

  it("drops the oldest events past the limit, only the user's own", async () => {
    table.count.mockResolvedValue(MAX_ACTIVITY + 2);
    table.findMany.mockResolvedValue([{ id: "a" }, { id: "b" }]);
    await logActivity("me", "PATH_ADDED", "Added a path");
    expect(table.findMany.mock.calls[0][0]).toMatchObject({
      where: { userId: "me" },
      orderBy: { createdAt: "asc" },
      take: 2,
    });
    expect(table.deleteMany.mock.calls[0][0].where).toEqual({
      userId: "me",
      id: { in: ["a", "b"] },
    });
  });

  it("never throws, so a failed log cannot fail the saved action", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    table.create.mockRejectedValue(new Error("database down"));
    await expect(logActivity("me", "NOTE_ADDED", "x")).resolves.toBeUndefined();
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});

describe("listRecentActivity", () => {
  it("reads only the signed-in user's events, newest first", async () => {
    await listRecentActivity(10);
    expect(table.findMany.mock.calls[0][0]).toEqual({
      where: { userId: "me" },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  });

  it("keeps the limit in a sensible range", async () => {
    await listRecentActivity(100000);
    await listRecentActivity(-5);
    expect(table.findMany.mock.calls[0][0].take).toBe(100);
    expect(table.findMany.mock.calls[1][0].take).toBe(1);
  });
});

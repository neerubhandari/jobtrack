import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from "@/lib/applications";
import { applicationSchema } from "@/lib/validators/application";

const table = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ db: { jobApplication: table } }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const input = applicationSchema.parse({ company: "Acme", role: "Dev" });

beforeEach(() => {
  vi.resetAllMocks();
  table.updateMany.mockResolvedValue({ count: 0 });
  table.deleteMany.mockResolvedValue({ count: 0 });
});

describe("applications are scoped to the signed-in user", () => {
  it("filters reads", async () => {
    await listApplications();
    await getApplication(ID);
    expect(table.findMany.mock.calls[0][0].where).toEqual({ userId: "me" });
    expect(table.findFirst.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
  });

  it("ignores a userId supplied with the data", async () => {
    await createApplication({ ...input, userId: "someone-else" } as never);
    expect(table.create.mock.calls[0][0].data.userId).toBe("me");
  });

  it("filters writes and reports a miss", async () => {
    expect(await updateApplication(ID, input)).toBe(false);
    expect(await deleteApplication(ID)).toBe(false);
    for (const call of [table.updateMany, table.deleteMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("does not query with a malformed id", async () => {
    expect(await getApplication("nope")).toBeNull();
    expect(await deleteApplication("nope")).toBe(false);
    expect(table.findFirst).not.toHaveBeenCalled();
    expect(table.deleteMany).not.toHaveBeenCalled();
  });
});

describe("applicationSchema", () => {
  const parse = (extra: object) =>
    applicationSchema.safeParse({ company: "Acme", role: "Dev", ...extra });

  it("defaults the status and stores blanks as null", () => {
    expect(parse({ notes: "", jobUrl: " ", appliedAt: "" }).data).toMatchObject(
      { status: "SAVED", notes: null, jobUrl: null, appliedAt: null },
    );
  });

  it("requires a company and role", () => {
    expect(parse({ company: "  " }).success).toBe(false);
    expect(parse({ role: "" }).success).toBe(false);
  });

  it("only allows web links", () => {
    expect(parse({ jobUrl: "https://example.com/job" }).success).toBe(true);
    expect(parse({ jobUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it("rejects an impossible date and unknown status", () => {
    expect(parse({ appliedAt: "2026-02-30" }).success).toBe(false);
    expect(parse({ status: "GHOSTED" }).success).toBe(false);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

import { logActivity } from "@/lib/activity";

import {
  clearFollowUp,
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  moveApplication,
  updateApplication,
} from "@/lib/applications";
import {
  applicationSchema,
  MAX_JOB_DESCRIPTION,
  moveApplicationSchema,
} from "@/lib/validators/application";

const table = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFirst: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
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
    table.create.mockResolvedValue({ id: ID });
    await createApplication({ ...input, userId: "someone-else" } as never);
    expect(table.create.mock.calls[0][0].data.userId).toBe("me");
  });

  it("records what was added and moved, for this user only", async () => {
    table.create.mockResolvedValue({ id: ID });
    await createApplication(input);
    expect(logActivity).toHaveBeenLastCalledWith(
      "me",
      "APPLICATION_ADDED",
      "Added Acme · Dev",
      ID,
    );

    table.findFirst.mockResolvedValue({ company: "Acme", status: "SAVED", appliedAt: null });
    table.updateMany.mockResolvedValue({ count: 1 });
    await moveApplication(ID, "INTERVIEWING");
    expect(logActivity).toHaveBeenLastCalledWith(
      "me",
      "APPLICATION_MOVED",
      "Moved Acme to Interview",
      ID,
    );
  });

  it("does not record a move that changes nothing", async () => {
    table.findFirst.mockResolvedValue({ company: "Acme", status: "APPLIED", appliedAt: new Date() });
    table.updateMany.mockResolvedValue({ count: 1 });
    await moveApplication(ID, "APPLIED");
    expect(logActivity).not.toHaveBeenCalled();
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

describe("clearFollowUp", () => {
  it("only clears the signed-in user's application", async () => {
    table.updateMany.mockResolvedValue({ count: 1 });
    expect(await clearFollowUp(ID)).toBe(true);
    expect(table.updateMany.mock.calls[0][0]).toEqual({
      where: { id: ID, userId: "me" },
      data: { followUpAt: null },
    });
    table.updateMany.mockResolvedValue({ count: 0 });
    expect(await clearFollowUp(ID)).toBe(false);
    expect(await clearFollowUp("nope")).toBe(false);
  });

  it("leaves the long description out of the list", async () => {
    await listApplications();
    expect(table.findMany.mock.calls[0][0].omit).toEqual({
      jobDescription: true,
    });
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

  it("stores the new fields, blank as null", () => {
    expect(
      parse({
        recruiterEmail: " sam@firm.example ",
        recruiterPhone: "+1 (555) 010-0142",
        followUpAt: "2026-03-12",
        jobDescription: " Build React apps ",
      }).data,
    ).toMatchObject({
      recruiterEmail: "sam@firm.example",
      recruiterPhone: "+1 (555) 010-0142",
      followUpAt: new Date("2026-03-12T00:00:00Z"),
      jobDescription: "Build React apps",
    });
    expect(
      parse({ recruiterEmail: "", recruiterPhone: " ", followUpAt: "", jobDescription: "" })
        .data,
    ).toMatchObject({
      recruiterEmail: null,
      recruiterPhone: null,
      followUpAt: null,
      jobDescription: null,
    });
  });

  it("rejects a bad email, phone, follow-up date or long description", () => {
    expect(parse({ recruiterEmail: "not an email" }).success).toBe(false);
    expect(parse({ recruiterPhone: "call me" }).success).toBe(false);
    expect(parse({ followUpAt: "2026-02-30" }).success).toBe(false);
    expect(parse({ jobDescription: "x".repeat(MAX_JOB_DESCRIPTION + 1) }).success).toBe(false);
    expect(parse({ jobDescription: "x".repeat(MAX_JOB_DESCRIPTION) }).success).toBe(true);
  });

  it("rejects an impossible date and unknown status", () => {
    expect(parse({ appliedAt: "2026-02-30" }).success).toBe(false);
    expect(parse({ status: "GHOSTED" }).success).toBe(false);
  });
});

describe("moveApplication", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-03-10T15:00:00Z") });
    table.updateMany.mockResolvedValue({ count: 1 });
    return () => vi.useRealTimers();
  });

  const current = (status: string, appliedAt: Date | null = null) =>
    table.findFirst.mockResolvedValue({ status, appliedAt });
  const written = () => table.updateMany.mock.calls[0][0];

  it("dates a job that leaves Saved, scoped to the user", async () => {
    current("SAVED");
    expect(await moveApplication(ID, "APPLIED")).toBe(true);
    expect(written()).toEqual({
      where: { id: ID, userId: "me" },
      data: { status: "APPLIED", appliedAt: new Date("2026-03-10T00:00:00Z") },
    });
  });

  it.each([
    ["SAVED", new Date("2026-01-02T00:00:00Z"), "APPLIED"],
    ["APPLIED", null, "OFFER"],
  ] as const)("leaves the date alone from %s (%s)", async (from, date, to) => {
    current(from, date);
    await moveApplication(ID, to);
    expect(written().data).toEqual({ status: to });
  });

  it("does not write when the user has no such application", async () => {
    table.findFirst.mockResolvedValue(null);
    expect(await moveApplication(ID, "OFFER")).toBe(false);
    expect(table.updateMany).not.toHaveBeenCalled();
  });

  it("rejects a bad id or status", () => {
    expect(
      moveApplicationSchema.safeParse({ id: ID, status: "OFFER" }).success,
    ).toBe(true);
    for (const value of [
      { id: "nope", status: "OFFER" },
      { id: ID, status: "HIRED" },
    ]) {
      expect(moveApplicationSchema.safeParse(value).success).toBe(false);
    }
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildDemoSkills } from "@/lib/demo";
import { filterSkills } from "@/lib/skill-filters";
import {
  addStarterSkills,
  createSkill,
  deleteSkill,
  getSkill,
  listSkills,
  updateSkill,
} from "@/lib/skills";
import { STARTER_SKILLS } from "@/lib/starter-skills";
import {
  MAX_SKILLS,
  skillNameKey,
  skillSchema,
  STARTER_ROLES,
} from "@/lib/validators/skill";

const table = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFirst: vi.fn(),
  count: vi.fn(),
  create: vi.fn(),
  createMany: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: { skill: table } }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const input = skillSchema.parse({ name: "React", category: "FRONTEND" });

beforeEach(() => {
  vi.resetAllMocks();
  table.findMany.mockResolvedValue([]);
  table.count.mockResolvedValue(0);
  table.updateMany.mockResolvedValue({ count: 0 });
  table.deleteMany.mockResolvedValue({ count: 0 });
});

describe("skillSchema", () => {
  it("fills in defaults and turns blanks into null", () => {
    expect(
      skillSchema.parse({
        name: "  Azure ",
        category: "CLOUD",
        confidence: "",
        notes: " ",
      }),
    ).toMatchObject({
      name: "Azure",
      status: "TO_LEARN",
      level: "BEGINNER",
      confidence: null,
      notes: null,
      lastStudiedAt: null,
    });
  });

  it("rejects a missing name or category and a bad rating", () => {
    for (const bad of [
      { name: "", category: "CLOUD" },
      { name: "Azure", category: "" },
      { name: "Azure", category: "CLOUD", confidence: "6" },
    ]) {
      expect(skillSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe("skills are scoped to the signed-in user", () => {
  it("filters reads, updates and deletes", async () => {
    await listSkills();
    await getSkill(ID);
    await updateSkill(ID, input);
    await deleteSkill(ID);
    expect(table.findMany.mock.calls[0][0].where).toEqual({ userId: "me" });
    for (const call of [table.findFirst, table.updateMany, table.deleteMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("reports another user's skill as missing", async () => {
    expect(await updateSkill(ID, input)).toBe("missing");
    expect(await deleteSkill(ID)).toBe(false);
  });

  it("ignores a userId supplied with the data", async () => {
    await createSkill({ ...input, userId: "other" } as typeof input);
    expect(table.create.mock.calls[0][0].data.userId).toBe("me");
  });
});

describe("saving", () => {
  it("reports a name that is already used", async () => {
    table.create.mockRejectedValue({ code: "P2002" });
    expect(await createSkill(input)).toBe("duplicate");
  });

  it("stops at the limit", async () => {
    table.count.mockResolvedValue(MAX_SKILLS);
    expect(await createSkill(input)).toBe("full");
    expect(table.create).not.toHaveBeenCalled();
  });
});

describe("starter lists", () => {
  it("have no repeated names", () => {
    for (const role of STARTER_ROLES) {
      const keys = STARTER_SKILLS[role].map((s) => skillNameKey(s.name));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it("skip skills the user already has", async () => {
    table.findMany.mockResolvedValue([{ nameKey: "react" }]);
    table.createMany.mockResolvedValue({ count: 1 });
    await addStarterSkills("FRONTEND");
    const names = table.createMany.mock.calls[0][0].data.map(
      (s: { name: string }) => s.name,
    );
    expect(names).not.toContain("React");
    expect(names).toContain("Redux");
  });
});

describe("filterSkills", () => {
  const skills = buildDemoSkills("me", new Date("2026-03-10T12:00:00Z"));

  it("combines the search, category and status", () => {
    const names = (...args: Parameters<typeof filterSkills> extends [
      unknown,
      ...infer Rest,
    ]
      ? Rest
      : never) => filterSkills(skills, ...args).map((s) => s.name);

    expect(names("red", "ALL", "ALL")).toEqual(["Redux"]);
    expect(names("", "FRONTEND", "LEARNING")).toEqual(["Redux"]);
    expect(names("", "CLOUD", "READY")).toEqual([]);
  });
});

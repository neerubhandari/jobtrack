import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildDemoSkills, buildDemoTopics } from "@/lib/demo";
import { isDue, skillProgress } from "@/lib/progress";
import { starterTopics } from "@/lib/starter-topics";
import {
  addStarterTopics,
  createTopic,
  deleteTopic,
  getTopic,
  listTopics,
  updateTopic,
} from "@/lib/topics";
import { topicSchema } from "@/lib/validators/topic";

const tables = vi.hoisted(() => ({
  skill: { findFirst: vi.fn() },
  topic: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: tables }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const input = topicSchema.parse({ name: "useEffect" });

beforeEach(() => {
  vi.resetAllMocks();
  tables.topic.count.mockResolvedValue(0);
  tables.topic.deleteMany.mockResolvedValue({ count: 0 });
});

describe("topics are scoped to the signed-in user", () => {
  it("filters reads and deletes", async () => {
    await listTopics();
    await getTopic(ID);
    await deleteTopic(ID);
    expect(tables.topic.findMany.mock.calls[0][0].where).toEqual({
      userId: "me",
    });
    for (const call of [tables.topic.findFirst, tables.topic.deleteMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("will not add a topic to another user's skill", async () => {
    expect(await createTopic(ID, input)).toEqual({ result: "missing" });
    expect(tables.skill.findFirst.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
    expect(tables.topic.create).not.toHaveBeenCalled();
  });

  it("will not change another user's topic", async () => {
    expect(await updateTopic(ID, input)).toEqual({ result: "missing" });
    expect(tables.topic.updateMany).not.toHaveBeenCalled();
  });
});

describe("starter topics", () => {
  it("are found by skill name in any case", () => {
    expect(starterTopics("  REACT ")).toContain("useEffect");
    expect(starterTopics("Cooking")).toEqual([]);
  });

  it("skip topics the skill already has", async () => {
    tables.skill.findFirst.mockResolvedValue({
      name: "React",
      topics: [{ nameKey: "useeffect" }],
    });
    tables.topic.createMany.mockResolvedValue({ count: 12 });
    await addStarterTopics(ID);
    const names = tables.topic.createMany.mock.calls[0][0].data.map(
      (t: { name: string }) => t.name,
    );
    expect(names).not.toContain("useEffect");
    expect(names).toHaveLength(12);
  });
});

describe("progress and revision", () => {
  it("averages the topics, else uses the skill's status", () => {
    expect(skillProgress("LEARNING", [])).toBe(33);
    expect(
      skillProgress("TO_LEARN", [{ status: "READY" }, { status: "TO_LEARN" }]),
    ).toBe(50);
  });

  it("is due today or earlier", () => {
    const now = new Date("2026-03-10T12:00:00Z");
    expect(isDue(new Date("2026-03-10T00:00:00Z"), now)).toBe(true);
    expect(isDue(new Date("2026-03-11T00:00:00Z"), now)).toBe(false);
    expect(isDue(null, now)).toBe(false);
  });

  it("builds demo topics only for skills that exist", () => {
    const now = new Date();
    const ids = new Map(
      buildDemoSkills("me", now).map((s) => [s.nameKey, s.name]),
    );
    expect(buildDemoTopics("me", ids, now)).toHaveLength(6);
    ids.delete("redux");
    expect(buildDemoTopics("me", ids, now)).toHaveLength(4);
  });
});

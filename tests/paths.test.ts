import { beforeEach, describe, expect, it, vi } from "vitest";

import { PATH_TEMPLATES, TEMPLATE_PREREQUISITES } from "@/lib/path-templates";
import {
  addPath,
  addPrerequisite,
  addSkillToPath,
  deletePath,
  getPath,
  updatePathSkill,
} from "@/lib/paths";
import { createsCycle, summarisePath } from "@/lib/roadmap";
import { starterQuestions } from "@/lib/starter-questions";
import { starterTopics } from "@/lib/starter-topics";
import { toNameKey } from "@/lib/validators/fields";
import { PATH_KINDS } from "@/lib/validators/path";

const tables = vi.hoisted(() => {
  const table = () => ({
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  });
  return {
    careerPath: table(),
    pathStage: table(),
    pathSkill: table(),
    skill: table(),
    topic: table(),
    question: table(),
    skillPrerequisite: table(),
    $transaction: vi.fn(),
  };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: tables }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const OTHER = "9d0e4f11-5b7d-4e9a-8c1f-2a6b3f8a1c2e";
const placement = {
  pathId: ID,
  stageId: ID,
  skillId: ID,
  priority: "HIGH" as const,
};

beforeEach(() => {
  vi.resetAllMocks();
  tables.$transaction.mockImplementation((run) => run(tables));
  tables.careerPath.deleteMany.mockResolvedValue({ count: 0 });
});

describe("paths are scoped to the signed-in user", () => {
  it("filters reads and deletes", async () => {
    await getPath(ID);
    await deletePath(ID);
    for (const call of [tables.careerPath.findFirst, tables.careerPath.deleteMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("will not place or move another user's skill", async () => {
    expect(await addSkillToPath(placement)).toBe("missing");
    expect(await updatePathSkill(placement)).toBe(false);
    expect(tables.pathSkill.create).not.toHaveBeenCalled();
    expect(tables.pathSkill.updateMany).not.toHaveBeenCalled();
  });

  it("will not link another user's skills", async () => {
    tables.skill.count.mockResolvedValue(1);
    expect(await addPrerequisite(ID, OTHER)).toBe("missing");
    expect(tables.skillPrerequisite.createMany).not.toHaveBeenCalled();
  });
});

describe("addPath", () => {
  it("creates only the skills the user is missing", async () => {
    const all = PATH_TEMPLATES.FRONTEND_FULL_STACK.flatMap((s) => s.skills);
    const rows = all.map((s) => ({ id: s.name, nameKey: toNameKey(s.name) }));
    tables.careerPath.create.mockResolvedValue({ id: "path" });
    tables.pathStage.create.mockResolvedValue({ id: "stage" });
    tables.skillPrerequisite.findMany.mockResolvedValue([]);
    tables.skill.findMany
      .mockResolvedValueOnce(rows.filter((r) => r.nameKey === "react"))
      .mockResolvedValueOnce(rows);

    expect(await addPath("FRONTEND_FULL_STACK")).toBe("added");
    const made = tables.skill.createMany.mock.calls[0][0].data;
    expect(made).toHaveLength(all.length - 1);
    expect(made.map((s: { name: string }) => s.name)).not.toContain("React");
  });

  it("brings topics and questions only for the new skills", async () => {
    const all = PATH_TEMPLATES.AI_ENGINEERING.flatMap((s) => s.skills);
    const rows = all.map((s) => ({ id: s.name, nameKey: toNameKey(s.name) }));
    tables.careerPath.create.mockResolvedValue({ id: "path" });
    tables.pathStage.create.mockResolvedValue({ id: "stage" });
    tables.skillPrerequisite.findMany.mockResolvedValue([]);
    tables.topic.count.mockResolvedValue(0);
    tables.question.count.mockResolvedValue(0);
    tables.skill.findMany
      .mockResolvedValueOnce(rows.filter((r) => r.nameKey === "python"))
      .mockResolvedValueOnce(rows);

    await addPath("AI_ENGINEERING");
    const topics = tables.topic.createMany.mock.calls[0][0].data;
    const questions = tables.question.createMany.mock.calls[0][0].data;
    expect(topics.some((t: { skillId: string }) => t.skillId === "RAG")).toBe(true);
    expect(topics.some((t: { skillId: string }) => t.skillId === "Python")).toBe(false);
    expect(questions.some((q: { skillId: string }) => q.skillId === "RAG")).toBe(true);
  });

  it("reports a path that is already there", async () => {
    tables.careerPath.create.mockRejectedValue({ code: "P2002" });
    expect(await addPath("AI_ENGINEERING")).toBe("duplicate");
  });
});

describe("starter content", () => {
  it("covers every skill in both roadmaps", () => {
    for (const kind of PATH_KINDS) {
      for (const stage of PATH_TEMPLATES[kind]) {
        for (const skill of stage.skills) {
          expect(starterTopics(skill.name).length, skill.name).toBeGreaterThan(0);
          expect(starterQuestions(skill.name).length, skill.name).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("roadmaps", () => {
  it("have no repeated skill within a path", () => {
    for (const kind of PATH_KINDS) {
      const keys = PATH_TEMPLATES[kind].flatMap((stage) =>
        stage.skills.map((s) => toNameKey(s.name)),
      );
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it("have prerequisites without loops", () => {
    const edges: { skillId: string; prerequisiteId: string }[] = [];
    for (const [skillId, prerequisiteId] of TEMPLATE_PREREQUISITES) {
      expect(createsCycle(edges, skillId, prerequisiteId)).toBe(false);
      edges.push({ skillId, prerequisiteId });
    }
  });

  it("spot a loop through several skills", () => {
    const edges = [
      { skillId: "c", prerequisiteId: "b" },
      { skillId: "b", prerequisiteId: "a" },
    ];
    expect(createsCycle(edges, "a", "c")).toBe(true);
    expect(createsCycle(edges, "c", "a")).toBe(false);
  });

  it("find the current stage and count high priorities", () => {
    expect(
      summarisePath([
        { name: "One", skills: [{ progress: 100, priority: "HIGH" }] },
        { name: "Two", skills: [{ progress: 0, priority: "HIGH" }] },
      ]),
    ).toEqual({
      progress: 50,
      highReady: 1,
      highTotal: 2,
      currentStage: "Two",
      stageNumber: 2,
    });
    expect(summarisePath([]).currentStage).toBeNull();
  });
});

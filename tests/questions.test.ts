import { beforeEach, describe, expect, it, vi } from "vitest";

import { filterQuestions, NO_FILTER } from "@/lib/question-rows";
import {
  addStarterQuestions,
  deleteQuestion,
  listQuestions,
  recordPractice,
  saveQuestion,
} from "@/lib/questions";
import { starterQuestions } from "@/lib/starter-questions";
import { practiceSchema, questionSchema } from "@/lib/validators/question";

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
  return { question: table(), skill: table(), topic: table() };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: tables }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const input = questionSchema.parse({ text: "Why?" });

beforeEach(() => {
  vi.resetAllMocks();
  tables.question.count.mockResolvedValue(0);
  tables.question.updateMany.mockResolvedValue({ count: 0 });
});

describe("questions are scoped to the signed-in user", () => {
  it("filters reads, deletes and practice results", async () => {
    await listQuestions();
    await deleteQuestion(ID);
    await recordPractice({
      id: ID,
      status: "CONFIDENT",
      confidence: 5,
      reviewLater: false,
    });
    expect(tables.question.findMany.mock.calls[0][0].where).toEqual({
      userId: "me",
    });
    for (const call of [tables.question.deleteMany, tables.question.updateMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("will not attach to or seed another user's skill", async () => {
    const linked = { ...input, link: { type: "skill" as const, id: ID } };
    expect(await saveQuestion(null, linked)).toEqual({ result: "missing" });
    expect(await addStarterQuestions(ID)).toBe(0);
    expect(tables.question.create).not.toHaveBeenCalled();
    expect(tables.question.createMany).not.toHaveBeenCalled();
  });

  it("keeps the saved answer unless a new one is given", async () => {
    await recordPractice({
      id: ID,
      status: "PRACTICING",
      confidence: null,
      reviewLater: true,
    });
    expect(tables.question.updateMany.mock.calls[0][0].data).not.toHaveProperty(
      "answer",
    );
  });
});

describe("validation and starters", () => {
  it("reads the checkbox and rejects blank text", () => {
    expect(input.reviewLater).toBe(false);
    expect(
      questionSchema.parse({ text: "A", reviewLater: "on" }).reviewLater,
    ).toBe(true);
    expect(questionSchema.safeParse({ text: " " }).success).toBe(false);
    expect(
      practiceSchema.safeParse({
        id: ID,
        status: "CONFIDENT",
        confidence: 9,
        reviewLater: false,
      }).success,
    ).toBe(false);
  });

  it("skips starter questions already there", async () => {
    tables.skill.findFirst.mockResolvedValue({ name: "React" });
    tables.question.findMany.mockResolvedValue([
      { text: starterQuestions("react")[0][2] },
    ]);
    tables.question.createMany.mockResolvedValue({ count: 4 });
    await addStarterQuestions(ID);
    expect(tables.question.createMany.mock.calls[0][0].data).toHaveLength(4);
  });
});

describe("filterQuestions", () => {
  const rows = [
    {
      text: "Closures?",
      about: "JavaScript",
      skillId: "js",
      type: "CONCEPTUAL" as const,
      difficulty: "EASY" as const,
      status: "CONFIDENT" as const,
      reviewLater: false,
    },
    {
      text: "Slow list?",
      about: "React",
      skillId: "react",
      type: "SCENARIO" as const,
      difficulty: "HARD" as const,
      status: "NOT_PRACTICED" as const,
      reviewLater: true,
    },
  ];

  it("applies each filter", () => {
    const run = (change: Partial<typeof NO_FILTER>) =>
      filterQuestions(rows, { ...NO_FILTER, ...change }).map((q) => q.text);
    expect(run({})).toHaveLength(2);
    for (const change of [
      { query: "react" },
      { skillId: "react" },
      { type: "SCENARIO" as const },
      { difficulty: "HARD" as const },
      { status: "NOT_PRACTICED" as const },
      { reviewOnly: true },
    ]) {
      expect(run(change)).toEqual(["Slow list?"]);
    }
  });
});

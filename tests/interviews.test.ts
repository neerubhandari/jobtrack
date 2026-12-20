import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_CHECKLISTS,
  formatWhen,
  prepProgress,
  splitInterviews,
  toInputValue,
} from "@/lib/interview-rows";
import {
  addChecklistItem,
  addInterviewQuestion,
  attach,
  deleteInterview,
  getInterview,
  listInterviews,
  saveInterview,
  setChecklistItem,
} from "@/lib/interviews";
import {
  INTERVIEW_TYPES,
  interviewSchema,
  MAX_ATTACHED,
  MAX_CHECKLIST_ITEMS,
  MAX_INTERVIEWS,
} from "@/lib/validators/interview";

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
  const db = {
    interview: table(),
    interviewChecklistItem: table(),
    interviewSkill: table(),
    interviewTopic: table(),
    interviewQuestion: table(),
    jobApplication: table(),
    skill: table(),
    topic: table(),
    question: table(),
    $transaction: vi.fn(),
  };
  return db;
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: tables }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const OTHER = "9b2d7c44-1e60-4f3a-a8d5-7c1e2f9a3b05";
const input = interviewSchema.parse({
  applicationId: ID,
  scheduledAt: "2027-01-05T10:30",
});

beforeEach(() => {
  vi.resetAllMocks();
  tables.interview.count.mockResolvedValue(1);
  tables.interview.updateMany.mockResolvedValue({ count: 0 });
});

describe("interviewSchema", () => {
  it("reads the time as entered and fills the defaults", () => {
    expect(input.scheduledAt.toISOString()).toBe("2027-01-05T10:30:00.000Z");
    expect(input.type).toBe("TECHNICAL");
    expect(input.status).toBe("SCHEDULED");
    expect(input.outcome).toBe("PENDING");
    expect(input.notes).toBeNull();
  });

  it.each(["", "tomorrow", "2027-13-45T10:30", "2027-01-05"])(
    "rejects the time %j",
    (scheduledAt) => {
      expect(
        interviewSchema.safeParse({ applicationId: ID, scheduledAt }).success,
      ).toBe(false);
    },
  );

  it("rejects a bad application id, type or outcome", () => {
    const base = { applicationId: ID, scheduledAt: "2027-01-05T10:30" };
    expect(interviewSchema.safeParse({ ...base, applicationId: "x" }).success).toBe(false);
    expect(interviewSchema.safeParse({ ...base, type: "CHAT" }).success).toBe(false);
    expect(interviewSchema.safeParse({ ...base, outcome: "HIRED" }).success).toBe(false);
  });
});

describe("helpers", () => {
  it("has a default checklist for every type", () => {
    for (const type of INTERVIEW_TYPES) {
      expect(DEFAULT_CHECKLISTS[type].length).toBeGreaterThan(0);
    }
  });

  it("counts ticked tasks and confident questions", () => {
    expect(prepProgress([], [])).toBe(0);
    expect(
      prepProgress(
        [{ done: true }, { done: false }],
        [{ status: "CONFIDENT" }, { status: "PRACTICING" }],
      ),
    ).toBe(50);
  });

  it("splits upcoming from past, soonest and latest first", () => {
    const at = (iso: string, status = "SCHEDULED" as const) => ({
      scheduledAt: new Date(iso),
      status,
    });
    const a = at("2027-01-07T09:00:00Z");
    const b = at("2027-01-05T09:00:00Z");
    const today = at("2027-01-04T08:00:00Z");
    const earlier = at("2027-01-01T09:00:00Z");
    const done = at("2027-01-09T09:00:00Z", "COMPLETED" as never);
    const { upcoming, past } = splitInterviews(
      [a, earlier, b, done, today],
      new Date("2027-01-04T20:00:00Z"),
    );
    expect(upcoming).toEqual([today, b, a]);
    expect(past).toEqual([done, earlier]);
  });

  it("shows and edits the time as entered", () => {
    const date = new Date("2027-01-05T10:30:00Z");
    expect(toInputValue(date)).toBe("2027-01-05T10:30");
    expect(formatWhen(date)).toContain("10:30");
  });
});

describe("interviews are scoped to the signed-in user", () => {
  it("filters reads and deletes", async () => {
    await listInterviews();
    await getInterview(ID);
    await deleteInterview(ID);
    expect(tables.interview.findMany.mock.calls[0][0].where).toEqual({
      userId: "me",
    });
    expect(tables.interview.findFirst.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
    expect(tables.interview.deleteMany.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
  });

  it("will not schedule against another user's application", async () => {
    tables.jobApplication.findFirst.mockResolvedValue(null);
    expect(await saveInterview(null, input)).toEqual({ result: "missing" });
    expect(await saveInterview(ID, input)).toEqual({ result: "missing" });
    expect(tables.jobApplication.findFirst.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
    expect(tables.interview.create).not.toHaveBeenCalled();
    expect(tables.interview.updateMany).not.toHaveBeenCalled();
  });

  it("starts a new interview with the checklist for its type", async () => {
    tables.jobApplication.findFirst.mockResolvedValue({ id: ID });
    tables.interview.create.mockResolvedValue({ id: OTHER });
    expect(await saveInterview(null, { ...input, type: "CODING" })).toEqual({
      result: "saved",
      id: OTHER,
    });
    const data = tables.interview.create.mock.calls[0][0].data;
    expect(data.userId).toBe("me");
    // The database takes the owner from the interview.
    expect(data.checklist.create[0]).not.toHaveProperty("userId");
    expect(data.checklist.create.map((c: { text: string }) => c.text)).toEqual(
      DEFAULT_CHECKLISTS.CODING,
    );
  });

  it("stops at the limit", async () => {
    tables.jobApplication.findFirst.mockResolvedValue({ id: ID });
    tables.interview.count.mockResolvedValue(MAX_INTERVIEWS);
    expect(await saveInterview(null, input)).toEqual({ result: "full" });
  });

  it("updates only its own interview", async () => {
    tables.jobApplication.findFirst.mockResolvedValue({ id: ID });
    await saveInterview(ID, input);
    expect(tables.interview.updateMany.mock.calls[0][0].where).toEqual({
      id: ID,
      userId: "me",
    });
  });
});

describe("checklist", () => {
  it("ignores blank tasks and other users' interviews", async () => {
    expect(await addChecklistItem(ID, "   ")).toBe(false);
    tables.interview.count.mockResolvedValue(0);
    expect(await addChecklistItem(ID, "Read the job post")).toBe(false);
    expect(tables.interviewChecklistItem.create).not.toHaveBeenCalled();
  });

  it("adds a task to the end, up to a limit", async () => {
    tables.interviewChecklistItem.count.mockResolvedValue(2);
    expect(await addChecklistItem(ID, " Read the job post ")).toBe(true);
    expect(tables.interviewChecklistItem.create.mock.calls[0][0].data).toEqual({
      userId: "me",
      interviewId: ID,
      text: "Read the job post",
      position: 2,
    });

    tables.interviewChecklistItem.count.mockResolvedValue(MAX_CHECKLIST_ITEMS);
    expect(await addChecklistItem(ID, "One more")).toBe(false);
  });

  it("ticks only the user's own task", async () => {
    await setChecklistItem(ID, OTHER, true);
    expect(tables.interviewChecklistItem.updateMany.mock.calls[0][0]).toEqual({
      where: { id: OTHER, interviewId: ID, userId: "me" },
      data: { done: true },
    });
  });
});

describe("attaching", () => {
  it("refuses a skill, topic or question that is not the user's", async () => {
    tables.skill.count.mockResolvedValue(0);
    tables.topic.count.mockResolvedValue(0);
    tables.question.count.mockResolvedValue(0);
    for (const kind of ["skill", "topic", "question"] as const) {
      expect(await attach(ID, kind, OTHER)).toBe(false);
    }
    expect(tables.skill.count.mock.calls[0][0].where).toEqual({
      id: OTHER,
      userId: "me",
    });
    expect(tables.interviewSkill.createMany).not.toHaveBeenCalled();
    expect(tables.interviewTopic.createMany).not.toHaveBeenCalled();
    expect(tables.interviewQuestion.createMany).not.toHaveBeenCalled();
  });

  it("refuses an interview that is not the user's", async () => {
    tables.interview.count.mockResolvedValue(0);
    expect(await attach(ID, "skill", OTHER)).toBe(false);
    expect(tables.skill.count).not.toHaveBeenCalled();
  });

  it("attaches once and stops at the limit", async () => {
    tables.skill.count.mockResolvedValue(1);
    tables.interviewSkill.count.mockResolvedValue(1);
    expect(await attach(ID, "skill", OTHER)).toBe(true);
    expect(tables.interviewSkill.createMany.mock.calls[0][0]).toEqual({
      data: [{ interviewId: ID, userId: "me", skillId: OTHER }],
      skipDuplicates: true,
    });

    tables.interviewSkill.count.mockResolvedValue(MAX_ATTACHED);
    expect(await attach(ID, "skill", OTHER)).toBe(false);
  });
});

describe("addInterviewQuestion", () => {
  it("writes the question and attaches it together", async () => {
    tables.interview.findFirst.mockResolvedValue({ type: "CODING" });
    tables.question.count.mockResolvedValue(0);
    tables.interviewQuestion.count.mockResolvedValue(0);
    const tx = {
      question: { create: vi.fn().mockResolvedValue({ id: OTHER }) },
      interviewQuestion: { create: vi.fn() },
    };
    tables.$transaction.mockImplementation((run) => run(tx));

    expect(await addInterviewQuestion(ID, "  Reverse a list?  ")).toBe(true);
    expect(tx.question.create.mock.calls[0][0].data).toEqual({
      userId: "me",
      text: "Reverse a list?",
      type: "CODING",
    });
    expect(tx.interviewQuestion.create.mock.calls[0][0].data).toEqual({
      userId: "me",
      interviewId: ID,
      questionId: OTHER,
    });
  });

  it("does nothing for a blank question or another user's interview", async () => {
    expect(await addInterviewQuestion(ID, "  ")).toBe(false);
    tables.interview.findFirst.mockResolvedValue(null);
    expect(await addInterviewQuestion(ID, "Why?")).toBe(false);
    expect(tables.$transaction).not.toHaveBeenCalled();
  });
});

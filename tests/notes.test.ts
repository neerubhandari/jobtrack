import { beforeEach, describe, expect, it, vi } from "vitest";

import { searchMaterial } from "@/lib/material-rows";
import {
  deleteNote,
  getNote,
  listStudyMaterial,
  saveNote,
  saveResource,
} from "@/lib/notes";
import { MAX_NOTES, noteSchema, resourceSchema } from "@/lib/validators/note";

const tables = vi.hoisted(() => {
  const table = () => ({
    findMany: vi.fn(),
    findFirst: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  });
  return { note: table(), resource: table(), skill: table(), topic: table() };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/activity", () => ({ logActivity: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: tables }));
vi.mock("@/lib/auth", () => ({
  requireUser: async () => ({ id: "me", email: "me@example.com" }),
}));

const ID = "3f8a1c2e-5b7d-4e9a-8c1f-2a6b9d0e4f11";
const note = noteSchema.parse({ title: "Hooks" });

beforeEach(() => {
  vi.resetAllMocks();
  tables.note.count.mockResolvedValue(0);
  tables.note.create.mockResolvedValue({ id: "new" });
  tables.note.updateMany.mockResolvedValue({ count: 0 });
});

describe("validation", () => {
  it("tidies tags and reads what a note is about", () => {
    const parsed = noteSchema.parse({
      title: "A",
      tags: "React, hooks ,react,",
      link: `topic:${ID}`,
    });
    expect(parsed.tags).toEqual(["react", "hooks"]);
    expect(parsed.link).toEqual({ type: "topic", id: ID });
    expect(note.link).toBeNull();
  });

  it("rejects unsafe addresses and made-up links", () => {
    expect(
      resourceSchema.safeParse({ title: "A", url: "javascript:alert(1)" })
        .success,
    ).toBe(false);
    expect(
      noteSchema.safeParse({ title: "A", link: "user:1" }).success,
    ).toBe(false);
  });
});

describe("notes are scoped to the signed-in user", () => {
  it("filters reads and deletes", async () => {
    tables.note.findMany.mockResolvedValue([]);
    tables.resource.findMany.mockResolvedValue([]);
    await listStudyMaterial({ skillId: ID });
    await getNote(ID);
    await deleteNote(ID);
    expect(tables.resource.findMany.mock.calls[0][0].where).toEqual({
      skillId: ID,
      userId: "me",
    });
    for (const call of [tables.note.findFirst, tables.note.deleteMany]) {
      expect(call.mock.calls[0][0].where).toEqual({ id: ID, userId: "me" });
    }
  });

  it("will not attach to another user's skill or topic", async () => {
    for (const type of ["skill", "topic"] as const) {
      const input = { ...note, link: { type, id: ID } };
      expect(await saveNote(null, input)).toEqual({ result: "missing" });
      expect(tables[type].findFirst.mock.calls[0][0].where).toEqual({
        id: ID,
        userId: "me",
      });
    }
    const resource = resourceSchema.parse({
      title: "A",
      url: "https://example.com",
      link: `skill:${ID}`,
    });
    expect(await saveResource(null, resource)).toEqual({ result: "missing" });
    expect(tables.note.create).not.toHaveBeenCalled();
    expect(tables.resource.create).not.toHaveBeenCalled();
  });

  it("takes the skill from the topic", async () => {
    tables.topic.findFirst.mockResolvedValue({ id: "t", skillId: "s" });
    await saveNote(null, { ...note, link: { type: "topic", id: ID } });
    expect(tables.note.create.mock.calls[0][0].data).toMatchObject({
      skillId: "s",
      topicId: "t",
      userId: "me",
    });
  });

  it("reports another user's note as missing, and stops at the limit", async () => {
    expect(await saveNote(ID, note)).toEqual({ result: "missing" });
    tables.note.count.mockResolvedValue(MAX_NOTES);
    expect(await saveNote(null, note)).toEqual({ result: "full" });
  });
});

describe("searchMaterial", () => {
  it("looks at tags, text and what it is about", () => {
    const items = [
      { title: "A", about: "React", tags: ["hooks"], text: "cleanup" },
      { title: "B", about: null, url: "https://redux.js.org" },
    ];
    for (const [query, title] of [
      ["react", "A"],
      ["HOOKS", "A"],
      ["cleanup", "A"],
      ["redux", "B"],
    ]) {
      expect(searchMaterial(items, query).map((i) => i.title)).toEqual([title]);
    }
  });
});

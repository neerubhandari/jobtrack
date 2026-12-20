import { describe, expect, it } from "vitest";

import { describeDays, listFollowUps } from "@/lib/follow-ups";

const now = new Date("2026-03-10T15:00:00Z");
const app = (id: string, followUpAt: string | null, status = "APPLIED") => ({
  id,
  company: id,
  role: "Dev",
  status,
  followUpAt: followUpAt ? new Date(`${followUpAt}T00:00:00Z`) : null,
  recruiterEmail: null,
  contactPerson: null,
});

describe("listFollowUps", () => {
  it("lists dated applications, most overdue first, with the days left", () => {
    const items = listFollowUps(
      [
        app("later", "2026-03-15"),
        app("overdue", "2026-03-07"),
        app("today", "2026-03-10"),
        app("none", null),
      ],
      now,
    );
    expect(items.map((i) => [i.id, i.days])).toEqual([
      ["overdue", -3],
      ["today", 0],
      ["later", 5],
    ]);
  });

  it("skips jobs that are over", () => {
    const items = listFollowUps(
      [
        app("offer", "2026-03-11", "OFFER"),
        app("rejected", "2026-03-11", "REJECTED"),
        app("open", "2026-03-11", "INTERVIEWING"),
      ],
      now,
    );
    expect(items.map((i) => i.id)).toEqual(["open"]);
  });

  it("treats any time today as today", () => {
    const late = new Date("2026-03-10T23:59:00Z");
    expect(listFollowUps([app("a", "2026-03-10")], late)[0].days).toBe(0);
  });
});

describe("describeDays", () => {
  it.each([
    [-3, "3 days overdue"],
    [-1, "1 day overdue"],
    [0, "Today"],
    [1, "Tomorrow"],
    [5, "In 5 days"],
  ])("%i", (days, text) => {
    expect(describeDays(days)).toBe(text);
  });
});

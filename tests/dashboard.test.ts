import { describe, expect, it } from "vitest";

import { filterApplications, getStats } from "@/lib/dashboard";

const now = new Date("2026-03-10T15:00:00Z");
const day = (value: string) => new Date(`${value}T00:00:00Z`);

describe("getStats", () => {
  it("returns zeros with no applications", () => {
    expect(getStats([], now)).toEqual({
      totalApplied: 0,
      thisWeek: 0,
      interviewing: 0,
      offers: 0,
      responseRate: 0,
    });
  });

  it("ignores saved jobs and counts rejections as replies", () => {
    const stats = getStats(
      [
        { status: "SAVED", appliedAt: day("2026-03-09") },
        { status: "APPLIED", appliedAt: day("2026-03-10") },
        { status: "INTERVIEWING", appliedAt: day("2026-03-04") },
        { status: "OFFER", appliedAt: day("2026-03-03") },
        { status: "REJECTED", appliedAt: null },
      ],
      now,
    );

    expect(stats).toEqual({
      totalApplied: 4,
      thisWeek: 2,
      interviewing: 1,
      offers: 1,
      responseRate: 75,
    });
  });
});

describe("filterApplications", () => {
  const rows = [
    { company: "Acme", role: "Engineer", status: "APPLIED" as const },
    { company: "Globex", role: "Designer", status: "OFFER" as const },
  ];

  it("searches company and role, ignoring case", () => {
    expect(filterApplications(rows, " acme ", "ALL")).toEqual([rows[0]]);
    expect(filterApplications(rows, "DESIGN", "ALL")).toEqual([rows[1]]);
  });

  it("combines the search with the status filter", () => {
    expect(filterApplications(rows, "", "OFFER")).toEqual([rows[1]]);
    expect(filterApplications(rows, "acme", "OFFER")).toEqual([]);
  });
});

import type { ApplicationStatusValue } from "@/lib/validators/application";

// Pure helpers for the dashboard. Safe to use in the browser.

const DAY_MS = 24 * 60 * 60 * 1000;

export function getStats(
  applications: {
    status: ApplicationStatusValue;
    appliedAt: Date | null;
  }[],
  now: Date,
) {
  // "Saved" jobs have not been applied to yet.
  const applied = applications.filter((a) => a.status !== "SAVED");
  const count = (status: ApplicationStatusValue) =>
    applied.filter((a) => a.status === status).length;

  // Applied dates are stored as midnight UTC. Covers today and six days back.
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  const thisWeek = applied.filter((a) => {
    const time = a.appliedAt?.getTime();
    return time !== undefined && time >= today - 6 * DAY_MS && time <= today;
  }).length;

  const interviewing = count("INTERVIEWING");
  const offers = count("OFFER");
  // A rejection is still a reply.
  const heardBack = interviewing + offers + count("REJECTED");

  return {
    totalApplied: applied.length,
    thisWeek,
    interviewing,
    offers,
    responseRate: applied.length
      ? Math.round((heardBack / applied.length) * 100)
      : 0,
  };
}

export function filterApplications<
  T extends {
    company: string;
    role: string;
    status: ApplicationStatusValue;
  },
>(applications: T[], query: string, status: ApplicationStatusValue | "ALL") {
  const needle = query.trim().toLowerCase();
  return applications.filter(
    (a) =>
      (status === "ALL" || a.status === status) &&
      (a.company.toLowerCase().includes(needle) ||
        a.role.toLowerCase().includes(needle)),
  );
}

export const STATUS_STYLES: Record<
  ApplicationStatusValue,
  { badge: string; text: string }
> = {
  SAVED: { badge: "bg-zinc-100 text-zinc-700", text: "text-zinc-600" },
  APPLIED: { badge: "bg-sky-100 text-sky-800", text: "text-sky-700" },
  INTERVIEWING: {
    badge: "bg-amber-100 text-amber-800",
    text: "text-amber-700",
  },
  OFFER: {
    badge: "bg-emerald-100 text-emerald-800",
    text: "text-emerald-700",
  },
  REJECTED: { badge: "bg-rose-100 text-rose-800", text: "text-rose-700" },
};

export function formatDate(date: Date | null) {
  return (
    date?.toLocaleDateString("en-US", {
      dateStyle: "medium",
      timeZone: "UTC",
    }) ?? "—"
  );
}

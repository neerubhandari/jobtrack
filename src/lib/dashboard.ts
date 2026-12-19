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
  SAVED: { badge: "bg-slate-400/15 text-slate-300", text: "text-slate-300" },
  APPLIED: {
    badge: "bg-indigo-400/15 text-indigo-300",
    text: "text-indigo-300",
  },
  INTERVIEWING: {
    badge: "bg-amber-400/15 text-amber-300",
    text: "text-amber-300",
  },
  OFFER: {
    badge: "bg-emerald-400/15 text-emerald-300",
    text: "text-emerald-300",
  },
  REJECTED: { badge: "bg-rose-400/15 text-rose-300", text: "text-rose-300" },
};

export function formatDate(date: Date | null) {
  return (
    date?.toLocaleDateString("en-US", {
      dateStyle: "medium",
      timeZone: "UTC",
    }) ?? "—"
  );
}

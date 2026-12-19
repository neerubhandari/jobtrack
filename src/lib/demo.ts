import type { ApplicationStatusValue } from "@/lib/validators/application";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long a demo account lives before the cleanup job removes it. */
export const DEMO_LIFETIME_MS = DAY_MS;

// The .invalid domain can never receive mail.
export const DEMO_EMAIL_SUFFIX = "@demo.invalid";

export const demoEmail = (userId: string) =>
  `demo-${userId}${DEMO_EMAIL_SUFFIX}`;

// company, role, status, days ago, notes. All companies are made up.
const SAMPLES: [string, string, ApplicationStatusValue, number, string?][] = [
  ["Northwind", "Frontend Engineer", "OFFER", 21, "Offer call went well."],
  ["Lumen Labs", "Full Stack Developer", "INTERVIEWING", 12, "Second round."],
  ["Harbor & Co", "Product Engineer", "INTERVIEWING", 9],
  ["Bluepeak", "Software Engineer", "APPLIED", 4],
  ["Fernway", "UI Engineer", "APPLIED", 2, "Referred by a friend."],
  ["Quillstone", "Web Developer", "APPLIED", 1],
  ["Marlow Systems", "Backend Engineer", "REJECTED", 18],
  ["Orchard Works", "React Developer", "SAVED", 0, "Apply this week."],
];

/** Sample data for a new demo account, dated relative to today. */
export function buildDemoApplications(userId: string, now: Date) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return SAMPLES.map(([company, role, status, daysAgo, notes]) => {
    const date = new Date(today - daysAgo * DAY_MS);
    return {
      userId,
      company,
      role,
      status,
      notes: notes ?? null,
      appliedAt: status === "SAVED" ? null : date,
      createdAt: date,
    };
  });
}

/** True only for anonymous accounts past their lifetime. */
export function isExpiredDemo(
  user: { is_anonymous?: boolean; created_at: string },
  now: Date,
) {
  return (
    user.is_anonymous === true &&
    now.getTime() - Date.parse(user.created_at) > DEMO_LIFETIME_MS
  );
}

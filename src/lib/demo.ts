import type { ApplicationStatusValue } from "@/lib/validators/application";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long a demo account lives before the cleanup job removes it. */
export const DEMO_LIFETIME_MS = DAY_MS;

// The .invalid domain can never receive mail.
export const DEMO_EMAIL_SUFFIX = "@demo.invalid";

export const demoEmail = (userId: string) =>
  `demo-${userId}${DEMO_EMAIL_SUFFIX}`;

type Sample = [
  company: string,
  role: string,
  status: ApplicationStatusValue,
  daysAgo: number,
  location: string,
  salary: string,
  contactPerson?: string,
  notes?: string,
];

// All companies and people are made up.
const SAMPLES: Sample[] = [
  ["Northwind", "Frontend Engineer", "OFFER", 21, "Dallas, TX", "$110k–$125k", "Sam Rivera", "Offer call went well."],
  ["Lumen Labs", "Full Stack Developer", "INTERVIEWING", 12, "Austin, TX (Remote)", "$120k–$140k", "Priya Shah", "Second round."],
  ["Harbor & Co", "Product Engineer", "INTERVIEWING", 9, "Boston, MA", "$105k–$120k"],
  ["Bluepeak", "Software Engineer", "APPLIED", 4, "Denver, CO", "$95k–$115k"],
  ["Fernway", "UI Engineer", "APPLIED", 2, "Remote", "$90k–$110k", "Alex Kim", "Referred by a friend."],
  ["Quillstone", "Web Developer", "APPLIED", 1, "Portland, OR", "$85k–$100k"],
  ["Marlow Systems", "Backend Engineer", "REJECTED", 18, "New York, NY", "$130k–$150k"],
  ["Orchard Works", "React Developer", "SAVED", 0, "Seattle, WA", "$100k–$120k", undefined, "Apply this week."],
];

/** Sample data for a new demo account, dated relative to today. */
export function buildDemoApplications(userId: string, now: Date) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;

  return SAMPLES.map(
    ([company, role, status, daysAgo, location, salary, contact, notes]) => {
      const date = new Date(today - daysAgo * DAY_MS);
      return {
        userId,
        company,
        role,
        status,
        location,
        salary,
        jobType: "FULL_TIME" as const,
        contactPerson: contact ?? null,
        notes: notes ?? null,
        appliedAt: status === "SAVED" ? null : date,
        createdAt: date,
      };
    },
  );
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

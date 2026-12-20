// Pure helpers. Safe to use in the browser.

const DAY_MS = 24 * 60 * 60 * 1000;

type FollowUpSource = {
  id: string;
  company: string;
  role: string;
  status: string;
  followUpAt: Date | null;
  recruiterEmail: string | null;
  contactPerson: string | null;
};

/** Jobs that are over, one way or the other, need no follow-up. */
const CLOSED = new Set(["OFFER", "REJECTED"]);

/**
 * Applications with a follow-up date, most overdue first. `days` is how many
 * days until the date: negative when it has passed, 0 for today.
 */
export function listFollowUps<T extends FollowUpSource>(
  applications: T[],
  now: Date,
) {
  const today = Math.floor(now.getTime() / DAY_MS) * DAY_MS;
  return applications
    .flatMap((application) =>
      application.followUpAt && !CLOSED.has(application.status)
        ? [
            {
              ...application,
              followUpAt: application.followUpAt,
              days: Math.round((application.followUpAt.getTime() - today) / DAY_MS),
            },
          ]
        : [],
    )
    .sort((a, b) => a.days - b.days);
}

/** "3 days overdue", "Today", "Tomorrow", "In 5 days". */
export function describeDays(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "1 day overdue";
  return days < 0 ? `${-days} days overdue` : `In ${days} days`;
}

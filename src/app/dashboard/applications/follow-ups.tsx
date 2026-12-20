import { doneFollowUp } from "@/app/dashboard/applications/actions";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dashboard";
import { describeDays, listFollowUps } from "@/lib/follow-ups";
import { cn } from "@/lib/utils";

type Application = Parameters<typeof listFollowUps>[0][number];

/** Applications to follow up on, most overdue first. Hidden when there are none. */
export function FollowUps({
  applications,
  now,
}: {
  applications: Application[];
  now: Date;
}) {
  const items = listFollowUps(applications, now);
  if (items.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-semibold">Follow-ups</h2>
      <ul aria-label="Follow-ups" className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border bg-card p-3 text-sm"
          >
            <span className="min-w-0 flex-1 break-words">
              <span className="font-medium">
                {item.company} · {item.role}
              </span>
              {(item.contactPerson || item.recruiterEmail) && (
                <span className="text-muted-foreground">
                  {" "}
                  · {item.contactPerson}
                  {item.contactPerson && item.recruiterEmail && " · "}
                  {item.recruiterEmail && (
                    <a href={`mailto:${item.recruiterEmail}`} className="underline">
                      {item.recruiterEmail}
                    </a>
                  )}
                </span>
              )}
            </span>
            <span
              className={cn(
                "whitespace-nowrap",
                item.days < 0 ? "font-medium text-destructive" : "text-muted-foreground",
              )}
            >
              {describeDays(item.days)} · {formatDate(item.followUpAt)}
            </span>
            <form action={doneFollowUp.bind(null, item.id)}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                aria-label={`Mark follow-up with ${item.company} done`}
              >
                Done
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}

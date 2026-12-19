import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { formatDate, STATUS_STYLES } from "@/lib/dashboard";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/validators/application";

export function Pipeline({
  applications,
}: {
  applications: {
    id: string;
    company: string;
    role: string;
    status: ApplicationStatusValue;
    appliedAt: Date | null;
  }[];
}) {
  return (
    <section aria-labelledby="pipeline-heading" className="flex flex-col gap-3">
      <h2
        id="pipeline-heading"
        className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
      >
        Pipeline view
      </h2>
      {/* Scrolls sideways on narrow screens. */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {APPLICATION_STATUSES.map((status) => {
          const items = applications.filter((a) => a.status === status);
          return (
            <section
              key={status}
              aria-label={`${STATUS_LABELS[status]} column`}
              className="flex min-h-64 min-w-52 flex-1 basis-0 flex-col gap-2 rounded-xl bg-muted/50 p-3 ring-1 ring-foreground/10"
            >
              <div className="flex items-center justify-between">
                <h3
                  className={`text-xs font-semibold tracking-wide uppercase ${STATUS_STYLES[status].text}`}
                >
                  {STATUS_LABELS[status]}
                </h3>
                <Badge variant="secondary">{items.length}</Badge>
              </div>
              {items.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground italic">
                  Empty
                </p>
              ) : (
                <ul className="flex max-h-112 flex-col gap-2 overflow-y-auto">
                  {items.map((a) => (
                    <li key={a.id}>
                      <Link
                        href={`/dashboard/applications/${a.id}/edit`}
                        className="flex flex-col gap-0.5 rounded-lg border bg-card p-3 hover:border-primary focus-visible:border-primary"
                      >
                        <span className="truncate text-sm font-semibold">
                          {a.company}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {a.role}
                        </span>
                        <span className="mt-2 text-xs text-muted-foreground">
                          {formatDate(a.appliedAt)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

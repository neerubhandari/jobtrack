import { Card, CardContent } from "@/components/ui/card";
import { getStats } from "@/lib/dashboard";
import type { ApplicationStatusValue } from "@/lib/validators/application";

export function StatCards({
  applications,
}: {
  applications: {
    status: ApplicationStatusValue;
    appliedAt: Date | null;
  }[];
}) {
  const stats = getStats(applications, new Date());
  const cards = [
    {
      label: "Total applied",
      value: stats.totalApplied,
      hint: "All time",
      color: "text-indigo-400",
    },
    {
      label: "This week",
      value: stats.thisWeek,
      hint: "Last 7 days",
      color: "text-teal-300",
    },
    {
      label: "In interview",
      value: stats.interviewing,
      hint: "Active now",
      color: "text-amber-300",
    },
    {
      label: "Offers",
      value: stats.offers,
      hint: "Received",
      color: "text-emerald-300",
    },
    {
      label: "Response rate",
      value: `${stats.responseRate}%`,
      hint: "Heard back",
      color: "text-violet-300",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="flex flex-col gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {card.label}
            </dt>
            <dd className={`text-3xl font-semibold ${card.color}`}>
              {card.value}
            </dd>
            <dd className="text-xs text-muted-foreground">{card.hint}</dd>
          </CardContent>
        </Card>
      ))}
    </dl>
  );
}

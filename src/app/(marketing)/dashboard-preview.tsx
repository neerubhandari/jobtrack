import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/validators/application";

// Made-up examples. No user data is read here.
const SAMPLES: {
  company: string;
  role: string;
  status: ApplicationStatusValue;
  applied: string;
}[] = [
  {
    company: "Northwind",
    role: "Frontend Engineer",
    status: "OFFER",
    applied: "Nov 3",
  },
  {
    company: "Lumen Labs",
    role: "Full Stack Developer",
    status: "INTERVIEWING",
    applied: "Nov 12",
  },
  {
    company: "Harbor & Co",
    role: "Product Engineer",
    status: "APPLIED",
    applied: "Nov 24",
  },
  {
    company: "Bluepeak",
    role: "Software Engineer",
    status: "SAVED",
    applied: "—",
  },
];

const STATUS_STYLES: Record<ApplicationStatusValue, string> = {
  SAVED: "bg-zinc-100 text-zinc-700",
  APPLIED: "bg-sky-100 text-sky-800",
  INTERVIEWING: "bg-amber-100 text-amber-800",
  OFFER: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-rose-100 text-rose-800",
};

export function DashboardPreview() {
  return (
    <figure id="demo" className="w-full max-w-4xl scroll-mt-6">
      <Card className="gap-0 py-0 text-left shadow-2xl shadow-indigo-500/10">
        <div
          aria-hidden="true"
          className="flex gap-1.5 border-b bg-muted/50 px-4 py-3"
        >
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        <CardContent className="flex flex-col gap-3 p-4 sm:p-6">
          <p className="text-lg font-semibold">Applications</p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead className="hidden sm:table-cell">Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Applied</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SAMPLES.map((sample) => (
                <TableRow key={sample.company}>
                  <TableCell className="py-3 font-medium">
                    {sample.company}
                    <span className="block text-xs font-normal text-muted-foreground sm:hidden">
                      {sample.role}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {sample.role}
                  </TableCell>
                  <TableCell>
                    <Badge className={STATUS_STYLES[sample.status]}>
                      {STATUS_LABELS[sample.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {sample.applied}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <figcaption className="mt-3 text-center text-xs text-muted-foreground">
        Dashboard preview with sample data
      </figcaption>
    </figure>
  );
}

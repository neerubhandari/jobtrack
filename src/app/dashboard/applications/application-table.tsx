import Link from "next/link";

import { DeleteButton } from "@/app/dashboard/applications/delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listApplications } from "@/lib/applications";
import { STATUS_LABELS } from "@/lib/validators/application";

export async function ApplicationTable() {
  const applications = await listApplications();

  if (applications.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        No applications yet. Add the first one to start tracking.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Company</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Applied</TableHead>
          <TableHead>Job</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {applications.map((application) => (
          <TableRow key={application.id}>
            <TableCell className="font-medium">{application.company}</TableCell>
            <TableCell>{application.role}</TableCell>
            <TableCell>
              <Badge variant="secondary">
                {STATUS_LABELS[application.status]}
              </Badge>
            </TableCell>
            <TableCell>
              {application.appliedAt?.toLocaleDateString("en-US", {
                dateStyle: "medium",
                timeZone: "UTC",
              }) ?? "—"}
            </TableCell>
            <TableCell>
              {application.jobUrl ? (
                <a
                  href={application.jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  View
                </a>
              ) : (
                "—"
              )}
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-2">
                <Link
                  href={`/dashboard/applications/${application.id}/edit`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Edit
                </Link>
                <DeleteButton
                  id={application.id}
                  label={`${application.role} at ${application.company}`}
                />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

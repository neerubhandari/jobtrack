"use client";

import Link from "next/link";
import { useState } from "react";

import { removeApplication } from "@/app/dashboard/applications/actions";
import { DeleteButton } from "@/components/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { filterApplications, STATUS_STYLES } from "@/lib/dashboard";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/validators/application";
import { cn } from "@/lib/utils";

type Row = {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatusValue;
  location: string | null;
  salary: string | null;
  resume: string | null;
  jobUrl: string | null;
  applied: string;
  updated: string;
};

const linkButton = cn(buttonVariants({ variant: "outline", size: "sm" }));

export function ApplicationTable({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ApplicationStatusValue | "ALL">("ALL");
  const visible = filterApplications(rows, query, status);

  return (
    <Card>
      <CardContent className="@container flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">All applications</h2>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Input
              type="search"
              aria-label="Search company or role"
              placeholder="Search company or role…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full sm:w-60"
            />
            <div
              role="group"
              aria-label="Filter by status"
              className="flex flex-wrap gap-1"
            >
              {(["ALL", ...APPLICATION_STATUSES] as const).map((value) => (
                <Button
                  key={value}
                  type="button"
                  size="sm"
                  variant={status === value ? "default" : "outline"}
                  aria-pressed={status === value}
                  onClick={() => setStatus(value)}
                >
                  {value === "ALL" ? "All" : STATUS_LABELS[value]}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            {rows.length === 0
              ? "No applications yet. Add the first one to start tracking."
              : "No applications match your search."}
          </p>
        ) : (
          <>
            {/* Where the table is too wide, each row becomes a card. */}
            <ul aria-label="Applications" className="flex flex-col gap-3 @4xl:hidden">
              {visible.map((row) => (
                <li
                  key={row.id}
                  className="flex flex-col gap-2 rounded-lg border p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{row.company}</p>
                      <p className="truncate text-sm">{row.role}</p>
                    </div>
                    <Badge className={STATUS_STYLES[row.status].badge}>
                      {STATUS_LABELS[row.status]}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {[row.location, row.salary].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Applied: {row.applied}
                  </p>
                  <RowActions row={row} className="flex-wrap" />
                </li>
              ))}
            </ul>
            <div className="hidden @4xl:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Job title</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Salary</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Last update</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-semibold">{row.company}</TableCell>
                      <TableCell>{row.role}</TableCell>
                      <TableCell>{row.location ?? "—"}</TableCell>
                      <TableCell>{row.salary ?? "—"}</TableCell>
                      <TableCell>
                        <Badge className={STATUS_STYLES[row.status].badge}>
                          {STATUS_LABELS[row.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.applied}</TableCell>
                      <TableCell>{row.updated}</TableCell>
                      <TableCell>
                        <RowActions row={row} className="justify-end" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RowActions({ row, className }: { row: Row; className?: string }) {
  return (
    <div className={cn("flex gap-2", className)}>
      {row.resume && (
        <a href={`/api/resume/${row.id}`} className={linkButton}>
          Resume
        </a>
      )}
      {row.jobUrl && (
        <a
          href={row.jobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkButton}
        >
          View
        </a>
      )}
      <Link
        href={`/dashboard/applications/${row.id}/edit`}
        className={linkButton}
      >
        Edit
      </Link>
      <DeleteButton
        action={removeApplication.bind(null, row.id)}
        title="Delete this application?"
        label={`${row.role} at ${row.company}`}
      />
    </div>
  );
}

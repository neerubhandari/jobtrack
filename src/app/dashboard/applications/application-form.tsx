"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";

import {
  saveApplication,
  type ApplicationFormState,
  type FormValues,
} from "@/app/dashboard/applications/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DASHBOARD_THEME } from "@/lib/theme";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
} from "@/lib/validators/application";

export function ApplicationForm({
  id,
  initialValues = {},
}: {
  id: string | null;
  initialValues?: FormValues;
}) {
  const [state, formAction, pending] = useActionState<
    ApplicationFormState,
    FormData
  >(saveApplication.bind(null, id), {});
  const [status, setStatus] = useState(initialValues.status ?? "SAVED");
  const values = state.values ?? initialValues;
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const prefix = useId();

  return (
    // Remount after a failed save so the fields show what was submitted.
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}company`}>Company</Label>
        <Input
          id={`${prefix}company`}
          name="company"
          defaultValue={values.company}
          maxLength={200}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}role`}>Role</Label>
        <Input
          id={`${prefix}role`}
          name="role"
          defaultValue={values.role}
          maxLength={200}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}status`}>Status</Label>
        <Select
          name="status"
          items={STATUS_LABELS}
          value={status}
          onValueChange={(value) => setStatus(value ?? "SAVED")}
        >
          <SelectTrigger id={`${prefix}status`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={DASHBOARD_THEME}>
            {APPLICATION_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {STATUS_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}appliedAt`}>Applied date</Label>
        <Input
          id={`${prefix}appliedAt`}
          name="appliedAt"
          type="date"
          defaultValue={values.appliedAt}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}jobUrl`}>Job URL</Label>
        <Input
          id={`${prefix}jobUrl`}
          name="jobUrl"
          type="url"
          defaultValue={values.jobUrl}
          placeholder="https://"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}notes`}>Notes</Label>
        <Textarea
          id={`${prefix}notes`}
          name="notes"
          defaultValue={values.notes}
          maxLength={5000}
          rows={5}
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Link href="/dashboard" className={buttonVariants({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

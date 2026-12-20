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
import {
  APPLICATION_STATUSES,
  JOB_TYPE_LABELS,
  JOB_TYPES,
  MAX_JOB_DESCRIPTION,
  STATUS_LABELS,
} from "@/lib/validators/application";
import { MAX_RESUME_BYTES } from "@/lib/validators/resume";

export function ApplicationForm({
  id,
  initialValues = {},
  resumeName,
  canUpload,
}: {
  id: string | null;
  initialValues?: FormValues;
  resumeName?: string;
  canUpload: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    ApplicationFormState,
    FormData
  >(saveApplication.bind(null, id), {});
  const [status, setStatus] = useState(initialValues.status ?? "SAVED");
  const values = state.values ?? initialValues;
  const [jobType, setJobType] = useState(initialValues.jobType ?? "");
  const [fileError, setFileError] = useState<string>();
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
        <Label htmlFor={`${prefix}role`}>Job title</Label>
        <Input
          id={`${prefix}role`}
          name="role"
          defaultValue={values.role}
          maxLength={200}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}location`}>Location</Label>
        <Input
          id={`${prefix}location`}
          name="location"
          defaultValue={values.location}
          maxLength={200}
          placeholder="Dallas, TX"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}jobType`}>Job type</Label>
        <Select
          name="jobType"
          items={JOB_TYPE_LABELS}
          value={jobType || null}
          onValueChange={(value) => setJobType(value ?? "")}
        >
          <SelectTrigger id={`${prefix}jobType`} className="w-full">
            <SelectValue placeholder="Not set" />
          </SelectTrigger>
          <SelectContent>
            {JOB_TYPES.map((value) => (
              <SelectItem key={value} value={value}>
                {JOB_TYPE_LABELS[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}salary`}>Salary</Label>
        <Input
          id={`${prefix}salary`}
          name="salary"
          defaultValue={values.salary}
          maxLength={100}
          placeholder="$90k–$110k"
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
          <SelectContent>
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
        <Label htmlFor={`${prefix}contactPerson`}>Contact person</Label>
        <Input
          id={`${prefix}contactPerson`}
          name="contactPerson"
          defaultValue={values.contactPerson}
          maxLength={200}
          placeholder="Recruiter name"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${prefix}recruiterEmail`}>Recruiter email</Label>
          <Input
            id={`${prefix}recruiterEmail`}
            name="recruiterEmail"
            type="email"
            defaultValue={values.recruiterEmail}
            maxLength={200}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${prefix}recruiterPhone`}>Recruiter phone</Label>
          <Input
            id={`${prefix}recruiterPhone`}
            name="recruiterPhone"
            type="tel"
            defaultValue={values.recruiterPhone}
            maxLength={50}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}followUpAt`}>Follow-up date</Label>
        <Input
          id={`${prefix}followUpAt`}
          name="followUpAt"
          type="date"
          defaultValue={values.followUpAt}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}resume`}>Resume</Label>
        {resumeName && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <a href={`/api/resume/${id}`} className="underline">
              {resumeName}
            </a>
            <label className="flex items-center gap-1">
              <input type="checkbox" name="removeResume" /> Remove
            </label>
          </div>
        )}
        {canUpload ? (
          <>
            <Input
              id={`${prefix}resume`}
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(event) => {
                const file = event.target.files?.[0];
                const tooBig = !!file && file.size > MAX_RESUME_BYTES;
                if (tooBig) event.target.value = "";
                setFileError(
                  tooBig ? "Resume must be 2 MB or less" : undefined,
                );
              }}
            />
            <p className="text-xs text-muted-foreground">
              PDF or Word, up to 2 MB.
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Sign up to upload a resume.
          </p>
        )}
        {fileError && (
          <p role="alert" className="text-sm text-destructive">
            {fileError}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}jobDescription`}>Job description</Label>
        <Textarea
          id={`${prefix}jobDescription`}
          name="jobDescription"
          defaultValue={values.jobDescription}
          maxLength={MAX_JOB_DESCRIPTION}
          rows={8}
          placeholder="Paste the job post here. It is used later to see which skills the job asks for."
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
        <Link href="/dashboard/applications" className={buttonVariants({ variant: "ghost" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

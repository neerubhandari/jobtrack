"use client";

import Link from "next/link";
import { useActionState, useId } from "react";

import {
  submitNote,
  submitResource,
  type MaterialFormState,
  type MaterialValues,
} from "@/app/dashboard/learning/notes/actions";
import { SelectField } from "@/components/select-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RESOURCE_KIND_LABELS } from "@/lib/validators/note";

type Props = {
  id: string | null;
  links: Record<string, string>;
  initialValues?: MaterialValues;
};

function Footer({ error, pending }: { error?: string; pending: boolean }) {
  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        <Link
          href="/dashboard/learning/notes"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancel
        </Link>
      </div>
    </>
  );
}

function TextField({
  name,
  label,
  ...props
}: React.ComponentProps<typeof Input> & { name: string; label: string }) {
  // Ids must be unique: Next.js keeps the previous page in the DOM, hidden.
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={name} {...props} />
    </div>
  );
}

export function NoteForm({ id, links, initialValues = {} }: Props) {
  const [state, formAction, pending] = useActionState<
    MaterialFormState,
    FormData
  >(submitNote.bind(null, id), {});
  const values = state.values ?? initialValues;
  const prefix = useId();

  return (
    // Remount after a failed save so the fields show what was submitted.
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <TextField
        name="title"
        label="Title"
        defaultValue={values.title}
        maxLength={200}
        required
      />
      <SelectField
        id={`${prefix}link`}
        name="link"
        label="About"
        options={{ "": "Nothing in particular", ...links }}
        initial={values.link}
        placeholder="Nothing in particular"
      />
      <TextField
        name="tags"
        label="Tags"
        defaultValue={values.tags}
        placeholder="hooks, revision"
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${prefix}body`}>Note (Markdown)</Label>
        <Textarea
          id={`${prefix}body`}
          name="body"
          defaultValue={values.body}
          maxLength={20000}
          rows={14}
          className="font-mono"
        />
      </div>
      <Footer error={state.error} pending={pending} />
    </form>
  );
}

export function ResourceForm({ id, links, initialValues = {} }: Props) {
  const [state, formAction, pending] = useActionState<
    MaterialFormState,
    FormData
  >(submitResource.bind(null, id), {});
  const values = state.values ?? initialValues;
  const prefix = useId();

  return (
    <form
      key={state.attempt ?? 0}
      action={formAction}
      className="flex flex-col gap-4"
    >
      <TextField
        name="title"
        label="Title"
        defaultValue={values.title}
        maxLength={200}
        required
      />
      <TextField
        name="url"
        label="URL"
        type="url"
        defaultValue={values.url}
        placeholder="https://"
        required
      />
      <SelectField
        id={`${prefix}kind`}
        name="kind"
        label="Type"
        options={RESOURCE_KIND_LABELS}
        initial={values.kind || "DOCUMENTATION"}
      />
      <SelectField
        id={`${prefix}link`}
        name="link"
        label="About"
        options={{ "": "Nothing in particular", ...links }}
        initial={values.link}
        placeholder="Nothing in particular"
      />
      <Footer error={state.error} pending={pending} />
    </form>
  );
}

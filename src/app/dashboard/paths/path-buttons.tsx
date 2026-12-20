"use client";

import { useActionState } from "react";

import { createPath } from "@/app/dashboard/paths/actions";
import { Button } from "@/components/ui/button";
import { PATH_LABELS, type PathKindValue } from "@/lib/validators/path";

export function AddPathButtons({ kinds }: { kinds: PathKindValue[] }) {
  const [state, formAction, pending] = useActionState(createPath, {});
  if (kinds.length === 0) return null;

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      {kinds.map((kind) => (
        <Button
          key={kind}
          type="submit"
          name="kind"
          value={kind}
          variant="outline"
          disabled={pending}
        >
          Add {PATH_LABELS[kind]} path
        </Button>
      ))}
      <span role="status" className="text-sm">
        {state.message}
      </span>
    </form>
  );
}

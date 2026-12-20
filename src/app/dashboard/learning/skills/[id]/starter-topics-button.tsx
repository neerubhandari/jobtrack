"use client";

import { useActionState } from "react";

import { addStarters } from "@/app/dashboard/learning/topics/actions";
import { Button } from "@/components/ui/button";

export function StarterTopicsButton({ skillId }: { skillId: string }) {
  const [state, formAction, pending] = useActionState(
    addStarters.bind(null, skillId),
    {},
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <Button type="submit" variant="outline" disabled={pending}>
        Add starter topics
      </Button>
      <span role="status" className="text-sm">
        {state.message}
      </span>
    </form>
  );
}

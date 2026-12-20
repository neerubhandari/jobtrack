"use client";

import { useActionState } from "react";

import { addStarters } from "@/app/dashboard/learning/questions/actions";
import { Button } from "@/components/ui/button";

export function StarterQuestionsButton({ skillId }: { skillId: string }) {
  const [state, formAction, pending] = useActionState(
    addStarters.bind(null, skillId),
    {},
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <span role="status" className="text-sm">
        {state.message}
      </span>
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        Add starter questions
      </Button>
    </form>
  );
}

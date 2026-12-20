"use client";

import { useActionState } from "react";

import { addStarters } from "@/app/dashboard/learning/skills/actions";
import { Button } from "@/components/ui/button";
import { STARTER_ROLE_LABELS, STARTER_ROLES } from "@/lib/validators/skill";

export function StarterButtons() {
  const [state, formAction, pending] = useActionState(addStarters, {});

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">Add a starter list:</span>
      {STARTER_ROLES.map((role) => (
        <Button
          key={role}
          type="submit"
          name="role"
          value={role}
          variant="outline"
          size="sm"
          disabled={pending}
        >
          {STARTER_ROLE_LABELS[role]}
        </Button>
      ))}
      <span role="status" className="text-sm">
        {state.message}
      </span>
    </form>
  );
}

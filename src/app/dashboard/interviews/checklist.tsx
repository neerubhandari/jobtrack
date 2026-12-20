"use client";

import { useOptimistic, useRef, useTransition } from "react";

import {
  addTask,
  removeTask,
  toggleTask,
} from "@/app/dashboard/interviews/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_CHECKLIST_ITEMS } from "@/lib/validators/interview";

type Item = { id: string; text: string; done: boolean };

export function Checklist({
  interviewId,
  items,
}: {
  interviewId: string;
  items: Item[];
}) {
  const [pending, startTransition] = useTransition();
  // Ticks show at once, then the saved state replaces them.
  const [shown, tick] = useOptimistic(
    items,
    (current, change: { id: string; done: boolean }) =>
      current.map((item) =>
        item.id === change.id ? { ...item, done: change.done } : item,
      ),
  );
  const form = useRef<HTMLFormElement>(null);

  return (
    <div className="flex flex-col gap-3">
      <ul aria-label="Checklist" className="flex flex-col gap-1">
        {shown.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.done}
                onChange={(event) => {
                  const done = event.target.checked;
                  startTransition(async () => {
                    tick({ id: item.id, done });
                    await toggleTask(interviewId, item.id, done);
                  });
                }}
              />
              <span
                className={
                  item.done ? "break-words text-muted-foreground line-through" : "break-words"
                }
              >
                {item.text}
              </span>
            </label>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Remove ${item.text}`}
              disabled={pending}
              onClick={() =>
                startTransition(() => removeTask(interviewId, item.id))
              }
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      {items.length < MAX_CHECKLIST_ITEMS && (
        <form
          ref={form}
          action={async (formData) => {
            await addTask(interviewId, formData);
            form.current?.reset();
          }}
          className="flex gap-2"
        >
          <Input
            name="text"
            placeholder="Add a task"
            aria-label="New task"
            maxLength={200}
            required
          />
          <Button type="submit" variant="outline">
            Add
          </Button>
        </form>
      )}
    </div>
  );
}

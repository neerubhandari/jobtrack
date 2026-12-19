"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";

import { prepareDemo } from "@/app/(marketing)/actions";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function DemoButton({ className }: { className?: string }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function openDemo() {
    setError(undefined);
    startTransition(async () => {
      try {
        const { auth } = createClient();
        const { data } = await auth.getUser();
        // Signed in from the browser, so Supabase rate limits each visitor
        // separately. Anyone already signed in keeps their session.
        if (!data.user) {
          const { error } = await auth.signInAnonymously();
          if (error) throw error;
        }
        await prepareDemo();
      } catch (cause) {
        unstable_rethrow(cause);
        setError("The demo is not available right now. Please try again.");
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className={className}
        disabled={pending}
        onClick={openDemo}
      >
        {pending ? "Opening demo…" : "View Demo"}
      </Button>
      {error && (
        <p role="alert" className="w-full text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

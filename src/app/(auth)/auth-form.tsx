"use client";

import Link from "next/link";
import { useActionState } from "react";

import { login, signup, type AuthState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const COPY = {
  login: {
    action: login,
    title: "Log in",
    description: "Welcome back to JobTrack.",
    autoComplete: "current-password",
    prompt: "No account?",
    link: { href: "/signup", label: "Sign up" },
  },
  signup: {
    action: signup,
    title: "Sign up",
    description: "Create your JobTrack account.",
    autoComplete: "new-password",
    prompt: "Already have an account?",
    link: { href: "/login", label: "Log in" },
  },
} as const;

export function AuthForm({ mode }: { mode: keyof typeof COPY }) {
  const copy = COPY[mode];
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    copy.action,
    {},
  );

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1>{copy.title}</h1>
          </CardTitle>
          <CardDescription>{copy.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                defaultValue={state.email}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={copy.autoComplete}
                minLength={mode === "signup" ? 8 : undefined}
                required
              />
            </div>
            {state.error && (
              <p role="alert" className="text-sm text-destructive">
                {state.error}
              </p>
            )}
            {state.message && (
              <p role="status" className="text-sm">
                {state.message}
              </p>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Please wait…" : copy.title}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="gap-1 text-sm">
          {copy.prompt}
          <Link href={copy.link.href} className="underline">
            {copy.link.label}
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}

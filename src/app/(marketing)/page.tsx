import type { Metadata } from "next";
import Link from "next/link";

import { DashboardPreview } from "@/app/(marketing)/dashboard-preview";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "JobTrack · Keep your job search organized",
  description:
    "Track the companies and roles you apply to, their status and your notes.",
};

const FEATURES = [
  {
    title: "Track applications",
    description:
      "Keep every company, role, job link and applied date in one list.",
  },
  {
    title: "Follow their status",
    description:
      "Move each one from saved to applied, interviewing, offer or rejected.",
  },
  {
    title: "Keep notes",
    description:
      "Write down contacts, interview questions and what to do next.",
  },
];

export default function HomePage() {
  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-[radial-gradient(60%_60%_at_50%_0%,var(--color-indigo-100),transparent)]"
      />
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between p-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          JobTrack
        </Link>
        <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
          Log in
        </Link>
      </header>
      <main className="mx-auto flex w-full max-w-5xl flex-col items-center gap-16 px-6 pt-12 pb-20">
        <section className="flex w-full flex-col items-center gap-6 text-center">
          <h1 className="max-w-3xl text-5xl font-semibold tracking-tighter text-balance sm:text-6xl">
            Your next opportunity starts here.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground text-balance">
            Track every application, its status and your notes in one place, so
            nothing slips through.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "h-11 px-6 text-base")}
            >
              Get Started
            </Link>
            <a
              href="#demo"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 border-foreground/20 px-6 text-base",
              )}
            >
              View Demo
            </a>
          </div>
          <div className="mt-8 flex w-full justify-center">
            <DashboardPreview />
          </div>
        </section>
        <ul className="grid w-full gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>
                    <h2>{feature.title}</h2>
                  </CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

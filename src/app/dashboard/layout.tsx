import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { logout } from "@/app/(auth)/actions";
import { leaveDemo } from "@/app/(marketing)/actions";
import { AppSidebar } from "@/app/dashboard/app-sidebar";
import { Button, buttonVariants } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        {/* Allowed to shrink, so wide content scrolls inside its own box. */}
        <div className="relative isolate flex min-w-0 flex-1 flex-col">
          {/* The same soft glow as the homepage. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-[radial-gradient(60%_60%_at_50%_0%,var(--color-indigo-100),transparent)]"
          />
          <header className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
            <SidebarTrigger />
            <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
              <Suspense fallback={null}>
                <Account />
              </Suspense>
              <Link
                href="/dashboard/applications/new"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                <Plus aria-hidden="true" />
                Add application
              </Link>
            </div>
          </header>
          <Suspense fallback={null}>
            <DemoBanner />
          </Suspense>
          {children}
        </div>
      </SidebarProvider>
    </TooltipProvider>
  );
}

async function Account() {
  const user = await requireUser();

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {user.isDemo ? "Demo account" : `Signed in as ${user.email}`}
      </p>
      {/* Demo visitors leave with "Sign up" in the banner instead. */}
      {!user.isDemo && (
        <form action={logout}>
          <Button type="submit" variant="outline" size="lg">
            Log out
          </Button>
        </form>
      )}
    </>
  );
}

async function DemoBanner() {
  const { isDemo } = await requireUser();
  if (!isDemo) return null;

  return (
    <div className="mx-auto w-full max-w-7xl px-6 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3">
        <p className="text-sm">
          You are trying the demo with sample data. It is deleted after about a
          day.
        </p>
        <form action={leaveDemo}>
          <Button type="submit">Sign up</Button>
        </form>
      </div>
    </div>
  );
}

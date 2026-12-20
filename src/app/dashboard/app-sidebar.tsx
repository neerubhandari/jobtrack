"use client";

import {
  BriefcaseBusiness,
  CalendarCheck,
  CircleHelp,
  LayoutDashboard,
  Library,
  ListChecks,
  NotebookPen,
  Route,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { isActivePath, NAV_GROUPS, type NavHref } from "@/lib/navigation";

const ICONS: Record<NavHref, typeof LayoutDashboard> = {
  "/dashboard": LayoutDashboard,
  "/dashboard/applications": BriefcaseBusiness,
  "/dashboard/paths": Route,
  "/dashboard/interviews": CalendarCheck,
  "/dashboard/learning/skills": Library,
  "/dashboard/learning/topics": ListChecks,
  "/dashboard/learning/notes": NotebookPen,
  "/dashboard/learning/questions": CircleHelp,
};

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <BriefcaseBusiness aria-hidden="true" className="size-4" />
              </span>
              <span className="font-semibold">JobTrack</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="App">
          {/* The path is unknown while pages with an id are prerendered. */}
          <Suspense fallback={<NavMenu pathname="" />}>
            <ActiveNavMenu />
          </Suspense>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}

function ActiveNavMenu() {
  return <NavMenu pathname={usePathname()} />;
}

function NavMenu({ pathname }: { pathname: string }) {
  const { setOpenMobile } = useSidebar();

  return NAV_GROUPS.map((group) => (
    <SidebarGroup key={group.label ?? "main"}>
      {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
      <SidebarMenu>
        {group.items.map(({ href, label }) => {
          const Icon = ICONS[href];
          const active = isActivePath(href, pathname);
          return (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                isActive={active}
                tooltip={label}
                render={
                  <Link href={href} aria-current={active ? "page" : undefined} />
                }
                onClick={() => setOpenMobile(false)}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  ));
}

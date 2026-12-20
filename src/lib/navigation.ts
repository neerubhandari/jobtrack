/** Sidebar entries. Only pages that exist are listed. */
export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/applications", label: "Job Applications" },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]["href"];

/** True when the sidebar entry covers the current page. */
export function isActivePath(href: NavHref, pathname: string) {
  // Every page is under /dashboard, so that entry only matches itself.
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sidebar entries. Only pages that exist are listed. */
export const NAV_GROUPS = [
  {
    label: null,
    items: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/dashboard/applications", label: "Job Applications" },
    ],
  },
  {
    label: "Learn",
    items: [
      { href: "/dashboard/paths", label: "Career Paths" },
      { href: "/dashboard/learning/topics", label: "Learning Topics" },
      { href: "/dashboard/learning/notes", label: "Notes & Resources" },
    ],
  },
  {
    label: "Interviews",
    items: [
      { href: "/dashboard/interviews", label: "Interview Preparation" },
      { href: "/dashboard/learning/questions", label: "Practice Questions" },
    ],
  },
  {
    label: "Skills",
    items: [{ href: "/dashboard/learning/skills", label: "Skills Library" }],
  },
] as const;

export type NavHref = (typeof NAV_GROUPS)[number]["items"][number]["href"];

/** True when the sidebar entry covers the current page. */
export function isActivePath(href: NavHref, pathname: string) {
  // Every page is under /dashboard, so that entry only matches itself.
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

import Link from "next/link";

/** The header of the public pages. Children are the links on the right. */
export function SiteHeader({ children }: { children: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 p-6">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        JobTrack
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1">
        {children}
      </nav>
    </header>
  );
}

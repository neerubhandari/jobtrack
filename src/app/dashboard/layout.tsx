export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      {/* The same soft glow as the homepage. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-160 bg-[radial-gradient(60%_60%_at_50%_0%,var(--color-indigo-100),transparent)]"
      />
      {children}
    </div>
  );
}

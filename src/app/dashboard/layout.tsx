import { DASHBOARD_THEME } from "@/lib/theme";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <div
      className={cn(
        DASHBOARD_THEME,
        "flex flex-1 flex-col bg-background text-foreground",
      )}
    >
      {children}
    </div>
  );
}

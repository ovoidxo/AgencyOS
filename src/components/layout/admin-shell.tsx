import Link from "next/link";
import { BarChart3, Bell, BriefcaseBusiness, FolderKanban, LogOut, Settings, Users } from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { getProfile, getUnreadNotificationCount } from "@/lib/queries";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/client", label: "Client Portal", icon: BriefcaseBusiness }
];

export async function AdminShell({ children }: { children: React.ReactNode }) {
  let unread = 0;
  let notificationSetupIssue = false;
  let compactUi = false;

  try {
    unread = await getUnreadNotificationCount();
  } catch {
    notificationSetupIssue = true;
  }

  try {
    compactUi = Boolean((await getProfile())?.compact_ui);
  } catch {
    compactUi = false;
  }

  return (
    <div className={cn("min-h-screen text-ink-900 dark:bg-ink-950 dark:text-paper-50", compactUi && "agencyos-compact")}>
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/70 bg-white/72 px-4 py-5 shadow-[12px_0_60px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-ink-900/80 lg:block">
        <Link href="/dashboard" className="flex items-center gap-3 px-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-ink-950 text-sm font-semibold text-white shadow-sm dark:bg-paper-50 dark:text-ink-950">
            AO
          </span>
          <span className="text-base font-semibold">AgencyOS</span>
        </Link>

        <nav className="mt-8 space-y-1">
          {navItems.map((item) => (
            <Link
              className="flex h-10 items-center gap-3 rounded-md px-3 text-sm text-ink-700 transition hover:bg-white hover:text-ink-950 hover:shadow-sm dark:text-white/62 dark:hover:bg-white/[0.07] dark:hover:text-white"
              href={item.href}
              key={item.href}
            >
              <item.icon className="size-4" aria-hidden />
              {item.label}
              {item.href === "/notifications" && unread > 0 ? (
                <span className="ml-auto rounded-md bg-coral-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {unread}
                </span>
              ) : null}
              {item.href === "/notifications" && notificationSetupIssue ? (
                <span className="ml-auto rounded-md bg-coral-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-coral-500">
                  Setup
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="absolute inset-x-4 bottom-5 space-y-1">
          <Link href="/settings" className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-ink-700 transition hover:bg-white hover:shadow-sm dark:text-white/62 dark:hover:bg-white/[0.07]">
            <Settings className="size-4" aria-hidden />
            Settings
          </Link>
          <form action={signOut}>
            <button className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-ink-700 transition hover:bg-white hover:shadow-sm dark:text-white/62 dark:hover:bg-white/[0.07]">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/70 bg-white/78 px-5 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/78 lg:hidden">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-md bg-ink-950 text-xs font-semibold text-white dark:bg-paper-50 dark:text-ink-950">
                AO
              </span>
              <span className="font-semibold">AgencyOS</span>
            </Link>
            <Link href="/settings" className="text-sm text-ink-700 dark:text-white/65">
              Settings
            </Link>
          </div>
        </header>
        <main className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10", compactUi ? "py-4 lg:py-6" : "py-6 lg:py-9")}>{children}</main>
      </div>
    </div>
  );
}

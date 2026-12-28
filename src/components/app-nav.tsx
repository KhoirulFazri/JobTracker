"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Kanban,
  CalendarClock,
  FileText,
  Settings,
  LogOut,
  Briefcase,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/applications", label: "Lamaran", icon: Kanban },
  { href: "/schedules", label: "Jadwal", icon: CalendarClock },
  { href: "/documents", label: "Dokumen", icon: FileText },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export function SidebarNav() {
  return (
    <Suspense fallback={<SidebarNavList pathname="" />}>
      <SidebarNavInner />
    </Suspense>
  );
}

function SidebarNavInner() {
  const pathname = usePathname();
  return <SidebarNavList pathname={pathname} />;
}

function SidebarNavList({ pathname }: { pathname: string }) {
  return (
    <nav className="flex-1 px-3 py-4 space-y-1">
      <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
        Menu Utama
      </p>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${
              active
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium shadow-2xs"
                : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/60"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileBottomNav() {
  return (
    <Suspense fallback={<MobileBottomNavList pathname="" />}>
      <MobileBottomNavInner />
    </Suspense>
  );
}

function MobileBottomNavInner() {
  const pathname = usePathname();
  return <MobileBottomNavList pathname={pathname} />;
}

function MobileBottomNavList({ pathname }: { pathname: string }) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md">
      <div className="grid grid-cols-5 h-16 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] transition ${
                active
                  ? "text-zinc-950 dark:text-zinc-50 font-semibold"
                  : "text-zinc-500 dark:text-zinc-400 font-normal"
              }`}
            >
              <div
                className={`px-3 py-1 rounded-full transition ${
                  active ? "bg-zinc-100 dark:bg-zinc-800" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileTopHeader({ userSlot }: { userSlot: React.ReactNode }) {
  return (
    <header className="md:hidden sticky top-0 z-30 h-14 px-4 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md flex items-center justify-between">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center">
          <Briefcase className="h-3.5 w-3.5" />
        </div>
        <span className="font-semibold text-sm tracking-tight">JobTracker</span>
      </Link>
      {userSlot}
    </header>
  );
}

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/70 transition"
    >
      <LogOut className="h-3.5 w-3.5" />
      Keluar dari akun
    </button>
  );
}

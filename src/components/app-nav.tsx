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
      <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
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
                ? "bg-black text-white dark:bg-white dark:text-black font-medium"
                : "text-neutral-600 hover:text-black hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.06]"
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
    <nav className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl glass-modal">
      <div className="grid grid-cols-5 h-15 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] transition ${
                active
                  ? "text-black dark:text-white font-semibold"
                  : "text-neutral-500 dark:text-neutral-400 font-normal"
              }`}
            >
              <div
                className={`px-3 py-1 rounded-full transition ${
                  active
                    ? "bg-black text-white dark:bg-white dark:text-black"
                    : ""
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
    <header className="md:hidden sticky top-0 z-30 h-14 px-4 glass-nav border-b border-white/75 dark:border-white/12 flex items-center justify-between">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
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
      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-500 hover:text-black hover:bg-black/[0.05] dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition"
    >
      <LogOut className="h-3.5 w-3.5" />
      Keluar dari akun
    </button>
  );
}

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
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Lamaran", icon: Kanban },
  { href: "/schedules", label: "Jadwal", icon: CalendarClock },
  { href: "/documents", label: "Dokumen", icon: FileText },
  { href: "/settings", label: "Akun", icon: Settings },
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
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
              active
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                : "text-slate-600 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800/70"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {item.label}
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
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur">
      <div className="grid grid-cols-5 h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                active
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-slate-500 dark:text-zinc-400"
              }`}
            >
              <Icon className="h-5 w-5" />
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
    <header className="md:hidden sticky top-0 z-30 h-14 px-4 border-b border-slate-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur flex items-center justify-between">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
          <Briefcase className="h-4 w-4" />
        </div>
        <span className="font-bold text-base">LacakKarir</span>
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
      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-400 dark:hover:bg-rose-950/40 transition"
    >
      <LogOut className="h-4 w-4" />
      Keluar Akun
    </button>
  );
}

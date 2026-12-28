import { Suspense } from "react";
import Link from "next/link";
import { Briefcase } from "lucide-react";
import { eq } from "drizzle-orm";
import {
  SidebarNav,
  MobileBottomNav,
  MobileTopHeader,
  SignOutButton,
} from "@/components/app-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { applications } from "@/db/schema";
import { isActiveApplicationStatus } from "@/lib/domain";

export default function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-zinc-950">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60">
        <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-200/70 dark:border-zinc-800/70">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="font-semibold text-base tracking-tight">
              LacakKarir
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <SidebarNav />

        <div className="p-3 border-t border-zinc-200/70 dark:border-zinc-800/70 space-y-1.5">
          <Suspense
            fallback={
              <div className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/60 animate-pulse" />
            }
          >
            <SidebarUserCard />
          </Suspense>
          <SignOutButton />
        </div>
      </aside>

      {/* Mobile Top Header */}
      <MobileTopHeader
        userSlot={
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Suspense
              fallback={
                <div className="h-6 w-20 rounded-full bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
              }
            >
              <MobileActiveBadge />
            </Suspense>
          </div>
        }
      />

      {/* Main Workspace */}
      <main className="flex-1 md:pl-60 pb-24 md:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}

async function getUserSnapshot() {
  const currentUser = await requireUser();
  const db = getDb();
  const rows = await db
    .select({ status: applications.status })
    .from(applications)
    .where(eq(applications.userId, currentUser.id));

  const activeCount = rows.filter((r) =>
    isActiveApplicationStatus(r.status)
  ).length;

  return {
    name: currentUser.name,
    email: currentUser.email,
    activeCount,
  };
}

async function SidebarUserCard() {
  const { name, email, activeCount } = await getUserSnapshot();
  const initial = (name.trim()[0] || "U").toUpperCase();

  return (
    <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-3 flex items-center gap-2.5">
      <div className="h-8 w-8 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center text-xs font-semibold shrink-0">
        {initial}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold truncate">{name}</p>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
          {email}
        </p>
        <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 mt-0.5 tabular-nums">
          {activeCount} lamaran aktif
        </p>
      </div>
    </div>
  );
}

async function MobileActiveBadge() {
  const { activeCount } = await getUserSnapshot();
  return (
    <Link
      href="/settings"
      className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 tabular-nums"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      {activeCount} aktif
    </Link>
  );
}

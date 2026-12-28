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
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-zinc-950">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200 dark:border-zinc-800">
          <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <Briefcase className="h-4 w-4" />
          </div>
          <Link href="/dashboard" className="font-bold text-lg tracking-tight">
            LacakKarir
          </Link>
        </div>

        <SidebarNav />

        <div className="p-3 border-t border-slate-200 dark:border-zinc-800 space-y-2">
          <Suspense
            fallback={
              <div className="h-16 rounded-xl bg-slate-100 dark:bg-zinc-800 animate-pulse" />
            }
          >
            <SidebarUserQuotaCard />
          </Suspense>
          <SignOutButton />
        </div>
      </aside>

      {/* Mobile Header */}
      <MobileTopHeader
        userSlot={
          <Suspense
            fallback={
              <div className="h-6 w-16 rounded-full bg-slate-100 dark:bg-zinc-800 animate-pulse" />
            }
          >
            <MobileQuotaPill />
          </Suspense>
        }
      />

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <MobileBottomNav />
    </div>
  );
}

async function getUserQuotaSnapshot() {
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
    plan: currentUser.plan,
    activeCount,
  };
}

async function SidebarUserQuotaCard() {
  const { name, email, activeCount } = await getUserQuotaSnapshot();

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold truncate">{name}</p>
        <span className="inline-flex items-center text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          Gratis
        </span>
      </div>
      <p className="text-[11px] text-slate-500 truncate">{email}</p>
      <p className="mt-2 text-[11px] text-blue-600 dark:text-blue-400 font-medium">
        {activeCount} lamaran aktif
      </p>
    </div>
  );
}

async function MobileQuotaPill() {
  const { activeCount } = await getUserQuotaSnapshot();
  return (
    <Link
      href="/settings"
      className="text-xs font-semibold px-2.5 py-1 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900"
    >
      {activeCount} aktif
    </Link>
  );
}

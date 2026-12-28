import { Suspense } from "react";
import Link from "next/link";
import {
  Briefcase,
  TrendingUp,
  CalendarClock,
  Award,
  ArrowRight,
  ArrowUpRight,
  History,
} from "lucide-react";
import { asc, desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  applications,
  applicationSchedules,
  applicationStatusHistory,
} from "@/db/schema";
import {
  computePipelineAnalytics,
  findGhostedSuggestions,
  SCHEDULE_STAGE_LABELS,
  STATUS_BADGE_CLASSES,
  STATUS_DOT_CLASSES,
  STATUS_LABELS,
} from "@/lib/domain";
import { GhostedSuggestionsBanner } from "@/components/ghosted-suggestions-banner";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Ringkasan</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Rasio dihitung dari riwayat tahapan sejak awal, bukan status
            terakhir saja.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/schedules"
            className="inline-flex items-center justify-center gap-1.5 h-10 rounded-xl glass-panel hover:bg-white/95 dark:hover:bg-white/[0.08] font-medium px-4 text-xs sm:text-sm transition"
          >
            Jadwal
          </Link>
          <Link
            href="/applications"
            className="inline-flex items-center justify-center gap-2 h-10 rounded-xl bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black font-medium px-4 text-xs sm:text-sm transition"
          >
            Semua Lamaran
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl glass-panel animate-pulse"
                />
              ))}
            </div>
            <div className="h-64 rounded-2xl glass-panel animate-pulse" />
          </div>
        }
      >
        <DashboardAnalyticsContent />
      </Suspense>
    </div>
  );
}

async function DashboardAnalyticsContent() {
  const currentUser = await requireUser();
  const db = getDb();

  const [userApps, userHistory, userSchedules] = await Promise.all([
    db
      .select()
      .from(applications)
      .where(eq(applications.userId, currentUser.id))
      .orderBy(desc(applications.lastActivityAt)),
    db
      .select()
      .from(applicationStatusHistory)
      .where(eq(applicationStatusHistory.userId, currentUser.id))
      .orderBy(desc(applicationStatusHistory.changedAt)),
    db
      .select()
      .from(applicationSchedules)
      .where(eq(applicationSchedules.userId, currentUser.id))
      .orderBy(asc(applicationSchedules.scheduledAt)),
  ]);

  const now = new Date();
  const analytics = computePipelineAnalytics(userApps, userHistory);
  const suggestions = findGhostedSuggestions(
    userApps,
    userSchedules,
    now,
    currentUser.ghostedThresholdDays
  );

  const appMap = new Map(userApps.map((a) => [a.id, a]));
  const upcomingSchedules = userSchedules
    .filter((s) => !s.completed && s.scheduledAt.getTime() >= now.getTime())
    .slice(0, 5);

  const recentTransitions = userHistory.slice(0, 6);

  return (
    <div className="space-y-6">
      <GhostedSuggestionsBanner
        suggestions={suggestions}
        thresholdDays={currentUser.ghostedThresholdDays}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Briefcase className="h-4 w-4" />}
          label="Lamaran Aktif"
          value={String(analytics.activeApplications)}
          subtext="Selain Wishlist, Rejected, & Ghosted"
          staggerClass="anim-stagger-1"
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Rasio Interview"
          value={`${analytics.interviewRatePercent}%`}
          subtext={`${analytics.everInterviewedCount} dari ${analytics.submittedApplications} lamaran terkirim`}
          staggerClass="anim-stagger-2"
        />
        <KpiCard
          icon={<CalendarClock className="h-4 w-4" />}
          label="Respons HR"
          value={`${analytics.responseRatePercent}%`}
          subtext={`${analytics.everScreenedCount} mencapai tahap seleksi`}
          staggerClass="anim-stagger-3"
        />
        <KpiCard
          icon={<Award className="h-4 w-4" />}
          label="Offer Diterima"
          value={String(analytics.everOfferedCount)}
          subtext={`Konversi offer ${analytics.offerRatePercent}%`}
          staggerClass="anim-stagger-4"
        />
      </div>

      {/* Funnel + Non-Active Separation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 anim-fade-up anim-stagger-2">
        <div className="lg:col-span-2 rounded-2xl glass-panel p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-base tracking-tight">
              Funnel Tahapan
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Lamaran yang pernah interview lalu ditolak tetap terhitung di
              tahap Interview.
            </p>
          </div>

          <div className="space-y-4">
            <FunnelBar
              label="Lamaran Terkirim"
              count={analytics.submittedApplications}
              base={analytics.submittedApplications}
              barClass="bg-black dark:bg-white"
            />
            <FunnelBar
              label="Mencapai Screening / Respons HR"
              count={analytics.everScreenedCount}
              base={analytics.submittedApplications}
              barClass="bg-neutral-700 dark:bg-neutral-300"
            />
            <FunnelBar
              label="Mencapai Interview / Technical Test"
              count={analytics.everInterviewedCount}
              base={analytics.submittedApplications}
              barClass="bg-neutral-500 dark:bg-neutral-400"
            />
            <FunnelBar
              label="Mendapat Offer"
              count={analytics.everOfferedCount}
              base={analytics.submittedApplications}
              barClass="bg-emerald-600 dark:bg-emerald-400"
            />
          </div>
        </div>

        {/* Rejected vs Ghosted vs Wishlist */}
        <div className="rounded-2xl glass-panel p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-base tracking-tight">
              Non-Aktif & Arsip
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Ditolak resmi, tanpa kabar, dan incaran yang belum dikirim.
            </p>

            <div className="mt-5 space-y-2.5">
              <ArchiveRow
                dotClass={STATUS_DOT_CLASSES.rejected}
                title="Rejected"
                subtitle="Ada konfirmasi penolakan resmi"
                count={analytics.rejectedCount}
              />
              <ArchiveRow
                dotClass={STATUS_DOT_CLASSES.ghosted}
                title="Ghosted"
                subtitle={`Tanpa kabar (${analytics.ghostedRatePercent}% dari terkirim)`}
                count={analytics.ghostedCount}
              />
              <ArchiveRow
                dotClass={STATUS_DOT_CLASSES.wishlist}
                title="Wishlist"
                subtitle="Target incaran, belum dikirim"
                count={analytics.wishlistCount}
              />
            </div>
          </div>

          <p className="text-[11px] text-neutral-500 mt-4 pt-3 border-t border-black/10 dark:border-white/10">
            Total keseluruhan {analytics.totalApplications} lamaran tercatat di
            workspace.
          </p>
        </div>
      </div>

      {/* Upcoming Interviews & Status History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 anim-fade-up anim-stagger-3">
        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-neutral-500" />
              Jadwal Mendatang
            </h2>
            <Link
              href="/schedules"
              className="text-xs font-medium text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white transition"
            >
              Semua jadwal &rarr;
            </Link>
          </div>

          {upcomingSchedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 py-8 px-4 text-center">
              <p className="text-xs text-neutral-500">
                Belum ada jadwal interview atau tes teknis terdekat.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingSchedules.map((sched) => {
                const app = appMap.get(sched.applicationId);
                return (
                  <div
                    key={sched.id}
                    className="p-3.5 rounded-xl glass-subtle flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-neutral-700 dark:text-neutral-300">
                        {SCHEDULE_STAGE_LABELS[sched.stage]}
                      </span>
                      <Link
                        href={`/applications/${sched.applicationId}`}
                        className="block text-sm font-medium hover:underline truncate mt-1"
                      >
                        {sched.title}
                      </Link>
                      <p className="text-xs text-neutral-500 truncate">
                        {app
                          ? `${app.companyName} · ${app.position}`
                          : "Lamaran"}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-xs font-semibold">
                        {sched.scheduledAt.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        {sched.scheduledAt.toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {sched.locationOrLink?.startsWith("http") ? (
                        <a
                          href={sched.locationOrLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-black dark:text-white hover:underline mt-0.5"
                        >
                          Buka
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
              <History className="h-4 w-4 text-neutral-500" />
              Aktivitas Status Terbaru
            </h2>
          </div>

          {recentTransitions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 py-8 px-4 text-center">
              <p className="text-xs text-neutral-500">
                Belum ada riwayat perubahan status lamaran.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-black/10 dark:divide-white/10">
              {recentTransitions.map((h) => {
                const app = appMap.get(h.applicationId);
                return (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/applications/${h.applicationId}`}
                        className="font-medium text-sm hover:underline truncate block"
                      >
                        {app
                          ? `${app.companyName} · ${app.position}`
                          : "Lamaran"}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-1">
                        {h.fromStatus ? (
                          <>
                            <span
                              className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.fromStatus]}`}
                            >
                              {STATUS_LABELS[h.fromStatus]}
                            </span>
                            <span className="text-neutral-400">&rarr;</span>
                          </>
                        ) : null}
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.toStatus]}`}
                        >
                          {STATUS_LABELS[h.toStatus]}
                        </span>
                      </div>
                    </div>
                    <time className="text-[11px] text-neutral-500 shrink-0 tabular-nums">
                      {h.changedAt.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </time>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  subtext,
  staggerClass = "",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
  staggerClass?: string;
}) {
  return (
    <div className={`rounded-2xl glass-panel glass-interactive anim-fade-up ${staggerClass} p-5`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          {label}
        </span>
        <div className="h-8 w-8 rounded-lg glass-subtle text-black dark:text-white flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-semibold tracking-tight tabular-nums mt-2.5">
        {value}
      </p>
      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
        {subtext}
      </p>
    </div>
  );
}

function FunnelBar({
  label,
  count,
  base,
  barClass,
}: {
  label: string;
  count: number;
  base: number;
  barClass: string;
}) {
  const pct = base === 0 ? 0 : Math.round((count / base) * 1000) / 10;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-medium text-neutral-700 dark:text-neutral-300">
          {label}
        </span>
        <span className="tabular-nums text-neutral-500 dark:text-neutral-400">
          <strong className="text-black dark:text-white">{count}</strong> ({pct}
          %)
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-black/[0.07] dark:bg-white/[0.1] overflow-hidden">
        <div
          className={`h-full rounded-full anim-bar transition-all ${barClass}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}

function ArchiveRow({
  dotClass,
  title,
  subtitle,
  count,
}: {
  dotClass: string;
  title: string;
  subtitle: string;
  count: number;
}) {
  return (
    <div className="p-3.5 rounded-xl glass-subtle flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-[11px] text-neutral-500 truncate">{subtitle}</p>
        </div>
      </div>
      <span className="text-lg font-semibold tabular-nums">{count}</span>
    </div>
  );
}

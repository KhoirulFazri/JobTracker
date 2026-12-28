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
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Metrik konversi dihitung dari seluruh riwayat status sejak awal,
            bukan hanya status terakhir.
          </p>
        </div>
        <Link
          href="/applications"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 font-medium px-4 py-2.5 text-sm shadow-2xs transition"
        >
          Buka Pipeline
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse"
                />
              ))}
            </div>
            <div className="h-64 rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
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
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Rasio Interview"
          value={`${analytics.interviewRatePercent}%`}
          subtext={`${analytics.everInterviewedCount} dari ${analytics.submittedApplications} lamaran terkirim`}
        />
        <KpiCard
          icon={<CalendarClock className="h-4 w-4" />}
          label="Respons HR"
          value={`${analytics.responseRatePercent}%`}
          subtext={`${analytics.everScreenedCount} mencapai tahap seleksi`}
        />
        <KpiCard
          icon={<Award className="h-4 w-4" />}
          label="Offer Diterima"
          value={String(analytics.everOfferedCount)}
          subtext={`Konversi offer ${analytics.offerRatePercent}%`}
        />
      </div>

      {/* Funnel + Non-Active Separation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-base tracking-tight">
              Funnel Konversi Riwayat Status
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Lamaran yang pernah masuk interview lalu berakhir Rejected atau
              Ghosted tetap dihitung pada tahapan Interview.
            </p>
          </div>

          <div className="space-y-4">
            <FunnelBar
              label="Lamaran Terkirim"
              count={analytics.submittedApplications}
              base={analytics.submittedApplications}
              barClass="bg-zinc-900 dark:bg-zinc-100"
            />
            <FunnelBar
              label="Mencapai Screening / Respons HR"
              count={analytics.everScreenedCount}
              base={analytics.submittedApplications}
              barClass="bg-zinc-700 dark:bg-zinc-300"
            />
            <FunnelBar
              label="Mencapai Interview / Technical Test"
              count={analytics.everInterviewedCount}
              base={analytics.submittedApplications}
              barClass="bg-zinc-500 dark:bg-zinc-400"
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
        <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-semibold text-base tracking-tight">
              Arsip & Non-Aktif
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Pemisahan antara penolakan resmi, tanpa kabar, dan daftar incaran.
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

          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
            Total keseluruhan {analytics.totalApplications} lamaran tercatat di
            workspace.
          </p>
        </div>
      </div>

      {/* Upcoming Interviews & Status History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-zinc-500" />
              Jadwal Mendatang
            </h2>
            <Link
              href="/schedules"
              className="text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 transition"
            >
              Semua jadwal &rarr;
            </Link>
          </div>

          {upcomingSchedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 py-8 px-4 text-center">
              <p className="text-xs text-zinc-500">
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
                    className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300">
                        {SCHEDULE_STAGE_LABELS[sched.stage]}
                      </span>
                      <Link
                        href={`/applications/${sched.applicationId}`}
                        className="block text-sm font-medium hover:underline truncate mt-1"
                      >
                        {sched.title}
                      </Link>
                      <p className="text-xs text-zinc-500 truncate">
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
                      <p className="text-[11px] text-zinc-500">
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
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-900 dark:text-zinc-100 hover:underline mt-0.5"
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

        <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
              <History className="h-4 w-4 text-zinc-500" />
              Aktivitas Status Terbaru
            </h2>
          </div>

          {recentTransitions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 py-8 px-4 text-center">
              <p className="text-xs text-zinc-500">
                Belum ada riwayat perubahan status lamaran.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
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
                            <span className="text-zinc-400">&rarr;</span>
                          </>
                        ) : null}
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.toStatus]}`}
                        >
                          {STATUS_LABELS[h.toStatus]}
                        </span>
                      </div>
                    </div>
                    <time className="text-[11px] text-zinc-400 shrink-0 tabular-nums">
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
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
        <div className="h-8 w-8 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-semibold tracking-tight tabular-nums mt-2.5">
        {value}
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{subtext}</p>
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
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </span>
        <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
          <strong className="text-zinc-900 dark:text-zinc-100">{count}</strong>{" "}
          ({pct}%)
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${barClass}`}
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
    <div className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/50 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-[11px] text-zinc-500 truncate">{subtitle}</p>
        </div>
      </div>
      <span className="text-lg font-semibold tabular-nums">{count}</span>
    </div>
  );
}

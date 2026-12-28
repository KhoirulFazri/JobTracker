import { Suspense } from "react";
import Link from "next/link";
import {
  Briefcase,
  TrendingUp,
  CalendarClock,
  Award,
  Ghost,
  XCircle,
  Bookmark,
  ArrowRight,
  ExternalLink,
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
  STATUS_LABELS,
} from "@/lib/domain";
import { GhostedSuggestionsBanner } from "@/components/ghosted-suggestions-banner";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard & Analitik
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
            Rasio interview dihitung dari seluruh riwayat status sejak awal,
            bukan hanya status terakhir.
          </p>
        </div>
        <Link
          href="/applications"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 text-sm shadow-xs transition"
        >
          Kelola Pipeline
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl bg-slate-100 dark:bg-zinc-900 animate-pulse"
                />
              ))}
            </div>
            <div className="h-64 rounded-2xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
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
      {/* 30-day Ghosted Auto-Suggestions */}
      <GhostedSuggestionsBanner
        suggestions={suggestions}
        thresholdDays={currentUser.ghostedThresholdDays}
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<Briefcase className="h-5 w-5 text-blue-600" />}
          label="Lamaran Aktif"
          value={String(analytics.activeApplications)}
          subtext="Selain Wishlist, Rejected, & Ghosted"
        />
        <KpiCard
          icon={<TrendingUp className="h-5 w-5 text-amber-600" />}
          label="Rasio Interview (Riwayat)"
          value={`${analytics.interviewRatePercent}%`}
          subtext={`${analytics.everInterviewedCount} dari ${analytics.submittedApplications} lamaran terkirim`}
        />
        <KpiCard
          icon={<CalendarClock className="h-5 w-5 text-indigo-600" />}
          label="Rasio Respons HR"
          value={`${analytics.responseRatePercent}%`}
          subtext={`${analytics.everScreenedCount} pernah masuk tahap seleksi`}
        />
        <KpiCard
          icon={<Award className="h-5 w-5 text-emerald-600" />}
          label="Offer Diterima"
          value={String(analytics.everOfferedCount)}
          subtext={`Konversi offer ${analytics.offerRatePercent}%`}
        />
      </div>

      {/* Funnel + Rejected vs Ghosted Separation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <h2 className="font-bold text-base">
            Funnel Konversi Berbasis Riwayat Status
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Lamaran yang sudah pernah interview lalu berakhir Rejected atau
            Ghosted tetap dihitung pada bar Interview.
          </p>

          <div className="space-y-4">
            <FunnelBar
              label="Lamaran Terkirim"
              count={analytics.submittedApplications}
              base={analytics.submittedApplications}
              colorClass="bg-blue-600"
            />
            <FunnelBar
              label="Mencapai Screening / Respons HR"
              count={analytics.everScreenedCount}
              base={analytics.submittedApplications}
              colorClass="bg-indigo-600"
            />
            <FunnelBar
              label="Mencapai Interview / Technical Test"
              count={analytics.everInterviewedCount}
              base={analytics.submittedApplications}
              colorClass="bg-amber-500"
            />
            <FunnelBar
              label="Mendapat Offer"
              count={analytics.everOfferedCount}
              base={analytics.submittedApplications}
              colorClass="bg-emerald-500"
            />
          </div>
        </div>

        {/* Rejected vs Ghosted vs Wishlist Breakdown */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-bold text-base">Status Non-Aktif Terpisah</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Membedakan penolakan resmi vs tanpa kabar dalam statistik.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <XCircle className="h-5 w-5 text-rose-600" />
                <div>
                  <p className="text-sm font-bold text-rose-900 dark:text-rose-200">
                    Rejected
                  </p>
                  <p className="text-[11px] text-rose-700/80 dark:text-rose-300/80">
                    Ada konfirmasi penolakan resmi
                  </p>
                </div>
              </div>
              <span className="text-xl font-extrabold text-rose-700 dark:text-rose-300">
                {analytics.rejectedCount}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Ghost className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
                <div>
                  <p className="text-sm font-bold">Ghosted</p>
                  <p className="text-[11px] text-slate-500">
                    Tanpa kabar ({analytics.ghostedRatePercent}% dari terkirim)
                  </p>
                </div>
              </div>
              <span className="text-xl font-extrabold">
                {analytics.ghostedCount}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bookmark className="h-5 w-5 text-slate-500" />
                <div>
                  <p className="text-sm font-bold">Wishlist</p>
                  <p className="text-[11px] text-slate-500">
                    Target incaran, belum dikirim
                  </p>
                </div>
              </div>
              <span className="text-xl font-extrabold">
                {analytics.wishlistCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Interviews & Recent History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-indigo-600" />
              Jadwal Mendatang
            </h2>
            <Link
              href="/schedules"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>

          {upcomingSchedules.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada jadwal interview atau technical test terdekat.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingSchedules.map((sched) => {
                const app = appMap.get(sched.applicationId);
                return (
                  <div
                    key={sched.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {SCHEDULE_STAGE_LABELS[sched.stage]}
                      </span>
                      <Link
                        href={`/applications/${sched.applicationId}`}
                        className="block text-sm font-semibold hover:text-blue-600 truncate mt-1"
                      >
                        {sched.title}
                      </Link>
                      <p className="text-xs text-slate-500 truncate">
                        {app
                          ? `${app.companyName} — ${app.position}`
                          : "Lamaran"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold">
                        {sched.scheduledAt.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      <p className="text-[11px] text-slate-500">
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
                          className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 hover:underline mt-0.5"
                        >
                          Join
                          <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <History className="h-4 w-4 text-blue-600" />
              Riwayat Perubahan Status Terbaru
            </h2>
          </div>

          {recentTransitions.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada aktivitas lamaran.
            </p>
          ) : (
            <div className="space-y-3">
              {recentTransitions.map((h) => {
                const app = appMap.get(h.applicationId);
                return (
                  <div
                    key={h.id}
                    className="flex items-center justify-between gap-3 text-xs pb-2.5 border-b last:border-b-0 border-slate-100 dark:border-zinc-800"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/applications/${h.applicationId}`}
                        className="font-semibold text-sm hover:text-blue-600 truncate block"
                      >
                        {app
                          ? `${app.companyName} — ${app.position}`
                          : "Lamaran"}
                      </Link>
                      <div className="flex items-center gap-1.5 mt-1">
                        {h.fromStatus ? (
                          <>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded border ${STATUS_BADGE_CLASSES[h.fromStatus]}`}
                            >
                              {STATUS_LABELS[h.fromStatus]}
                            </span>
                            <span className="text-slate-400">→</span>
                          </>
                        ) : null}
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${STATUS_BADGE_CLASSES[h.toStatus]}`}
                        >
                          {STATUS_LABELS[h.toStatus]}
                        </span>
                      </div>
                    </div>
                    <time className="text-[11px] text-slate-400 shrink-0">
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
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
          {label}
        </span>
        <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-extrabold mt-2">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{subtext}</p>
    </div>
  );
}

function FunnelBar({
  label,
  count,
  base,
  colorClass,
}: {
  label: string;
  count: number;
  base: number;
  colorClass: string;
}) {
  const pct = base === 0 ? 0 : Math.round((count / base) * 1000) / 10;
  return (
    <div>
      <div className="flex justify-between text-xs font-medium mb-1.5">
        <span>{label}</span>
        <span>
          <strong>{count}</strong> ({pct}%)
        </span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${colorClass}`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}

export const APPLICATION_STATUSES = [
  "wishlist",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "ghosted",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  screening: "Screening / HR",
  interview: "Interview / Test",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
};

export const STATUS_BADGE_CLASSES: Record<ApplicationStatus, string> = {
  wishlist: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  applied: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
  screening: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
  interview: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  offer: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  rejected: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  ghosted: "bg-zinc-100 text-zinc-600 border-zinc-300 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-700",
};

export const WORK_MODES = ["remote", "hybrid", "onsite"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
};

export const SCHEDULE_STAGES = [
  "hr_screening",
  "technical_test",
  "user_interview",
  "final_interview",
  "offering_call",
  "follow_up",
] as const;

export type ScheduleStage = (typeof SCHEDULE_STAGES)[number];

export const SCHEDULE_STAGE_LABELS: Record<ScheduleStage, string> = {
  hr_screening: "HR Screening",
  technical_test: "Technical Test",
  user_interview: "User Interview",
  final_interview: "Final / Direksi",
  offering_call: "Offering Call",
  follow_up: "Follow-up",
};

export const DOCUMENT_CATEGORIES = ["cv", "cover_letter", "portfolio", "other"] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  cv: "CV / Resume",
  cover_letter: "Cover Letter",
  portfolio: "Portofolio",
  other: "Dokumen Lain",
};

export type PlanTier = "free" | "pro";

/**
 * Definisi "lamaran aktif": semua status selain Wishlist, Rejected, dan Ghosted.
 */
const INACTIVE_STATUSES = new Set<ApplicationStatus>([
  "wishlist",
  "rejected",
  "ghosted",
]);

export function isActiveApplicationStatus(status: ApplicationStatus): boolean {
  return !INACTIVE_STATUSES.has(status);
}

export interface AnalyticsApplicationInput {
  id: string;
  companyName: string;
  position: string;
  status: ApplicationStatus;
  lastActivityAt: Date;
  ghostedSnoozedUntil?: Date | null;
}

export interface StatusHistoryEntryInput {
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedAt: Date;
}

export interface ScheduleSummaryInput {
  id: string;
  applicationId: string;
  scheduledAt: Date;
  completed: boolean;
}

export interface PipelineAnalytics {
  totalApplications: number;
  activeApplications: number;
  submittedApplications: number;
  everScreenedCount: number;
  everInterviewedCount: number;
  everOfferedCount: number;
  rejectedCount: number;
  ghostedCount: number;
  wishlistCount: number;
  /** Rasio interview dihitung dari riwayat status (termasuk yang akhirnya Rejected/Ghosted) */
  interviewRatePercent: number;
  responseRatePercent: number;
  offerRatePercent: number;
  ghostedRatePercent: number;
  statusCounts: Record<ApplicationStatus, number>;
}

const SUBMITTED_STAGES = new Set<ApplicationStatus>([
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "ghosted",
]);

const RESPONSE_STAGES = new Set<ApplicationStatus>([
  "screening",
  "interview",
  "offer",
]);

const INTERVIEW_STAGES = new Set<ApplicationStatus>(["interview", "offer"]);

/**
 * Menghitung metrik pipeline berdasarkan riwayat status sejak awal, bukan hanya status terakhir.
 * Lamaran yang pernah masuk tahap interview lalu berakhir Rejected tetap dihitung pernah interview.
 */
export function computePipelineAnalytics(
  applications: AnalyticsApplicationInput[],
  history: StatusHistoryEntryInput[]
): PipelineAnalytics {
  const statusCounts: Record<ApplicationStatus, number> = {
    wishlist: 0,
    applied: 0,
    screening: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    ghosted: 0,
  };

  const stagesByApp = new Map<string, Set<ApplicationStatus>>();

  for (const app of applications) {
    statusCounts[app.status] += 1;
    stagesByApp.set(app.id, new Set([app.status]));
  }

  for (const item of history) {
    let stageSet = stagesByApp.get(item.applicationId);
    if (!stageSet) {
      stageSet = new Set();
      stagesByApp.set(item.applicationId, stageSet);
    }
    if (item.fromStatus) stageSet.add(item.fromStatus);
    stageSet.add(item.toStatus);
  }

  let activeApplications = 0;
  let submittedApplications = 0;
  let everScreenedCount = 0;
  let everInterviewedCount = 0;
  let everOfferedCount = 0;

  for (const app of applications) {
    if (isActiveApplicationStatus(app.status)) {
      activeApplications += 1;
    }

    const visited = stagesByApp.get(app.id) ?? new Set([app.status]);
    const wasSubmitted = Array.from(visited).some((s) => SUBMITTED_STAGES.has(s));
    if (!wasSubmitted) continue;

    submittedApplications += 1;

    if (Array.from(visited).some((s) => RESPONSE_STAGES.has(s))) {
      everScreenedCount += 1;
    }
    if (Array.from(visited).some((s) => INTERVIEW_STAGES.has(s))) {
      everInterviewedCount += 1;
    }
    if (visited.has("offer")) {
      everOfferedCount += 1;
    }
  }

  const pct = (num: number, den: number) =>
    den === 0 ? 0 : Math.round((num / den) * 1000) / 10;

  return {
    totalApplications: applications.length,
    activeApplications,
    submittedApplications,
    everScreenedCount,
    everInterviewedCount,
    everOfferedCount,
    rejectedCount: statusCounts.rejected,
    ghostedCount: statusCounts.ghosted,
    wishlistCount: statusCounts.wishlist,
    interviewRatePercent: pct(everInterviewedCount, submittedApplications),
    responseRatePercent: pct(everScreenedCount, submittedApplications),
    offerRatePercent: pct(everOfferedCount, submittedApplications),
    ghostedRatePercent: pct(statusCounts.ghosted, submittedApplications),
    statusCounts,
  };
}

export interface GhostedSuggestion {
  applicationId: string;
  companyName: string;
  position: string;
  currentStatus: ApplicationStatus;
  daysWithoutUpdate: number;
}

const GHOSTABLE_ACTIVE_STATUSES = new Set<ApplicationStatus>([
  "applied",
  "screening",
  "interview",
]);

/**
 * Menyarankan status "Ghosted" untuk lamaran aktif (selain Offer) yang tidak ada aktivitas
 * selama >= thresholdDays (default 30 hari) dan tidak punya jadwal interview mendatang.
 */
export function findGhostedSuggestions(
  applications: AnalyticsApplicationInput[],
  schedules: ScheduleSummaryInput[],
  now: Date,
  thresholdDays = 30
): GhostedSuggestion[] {
  const appsWithUpcomingSchedule = new Set<string>();
  const nowMs = now.getTime();

  for (const s of schedules) {
    if (!s.completed && s.scheduledAt.getTime() > nowMs) {
      appsWithUpcomingSchedule.add(s.applicationId);
    }
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const suggestions: GhostedSuggestion[] = [];

  for (const app of applications) {
    if (!GHOSTABLE_ACTIVE_STATUSES.has(app.status)) continue;
    if (appsWithUpcomingSchedule.has(app.id)) continue;
    if (app.ghostedSnoozedUntil && app.ghostedSnoozedUntil.getTime() > nowMs) {
      continue;
    }

    const daysWithoutUpdate = Math.floor(
      (nowMs - app.lastActivityAt.getTime()) / msPerDay
    );

    if (daysWithoutUpdate >= thresholdDays) {
      suggestions.push({
        applicationId: app.id,
        companyName: app.companyName,
        position: app.position,
        currentStatus: app.status,
        daysWithoutUpdate,
      });
    }
  }

  return suggestions.sort((a, b) => b.daysWithoutUpdate - a.daysWithoutUpdate);
}

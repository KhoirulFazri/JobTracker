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
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
  ghosted: "Ghosted",
};

export const STATUS_BADGE_CLASSES: Record<ApplicationStatus, string> = {
  wishlist:
    "bg-black/[0.04] text-neutral-700 border-black/15 dark:bg-white/[0.06] dark:text-neutral-300 dark:border-white/15",
  applied:
    "bg-blue-500/10 text-blue-700 border-blue-500/25 dark:bg-blue-400/15 dark:text-blue-300 dark:border-blue-400/25",
  screening:
    "bg-cyan-500/10 text-cyan-800 border-cyan-500/25 dark:bg-cyan-400/15 dark:text-cyan-300 dark:border-cyan-400/25",
  interview:
    "bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/30",
  offer:
    "bg-emerald-500/12 text-emerald-800 border-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/30",
  rejected:
    "bg-rose-500/12 text-rose-800 border-rose-500/30 dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/30",
  ghosted:
    "bg-neutral-500/10 text-neutral-500 border-neutral-500/20 dark:bg-white/[0.05] dark:text-neutral-400 dark:border-white/12",
};

export const STATUS_DOT_CLASSES: Record<ApplicationStatus, string> = {
  wishlist: "bg-neutral-400 dark:bg-neutral-500",
  applied: "bg-blue-500 dark:bg-blue-400",
  screening: "bg-cyan-500 dark:bg-cyan-400",
  interview: "bg-amber-500 dark:bg-amber-400",
  offer: "bg-emerald-500 dark:bg-emerald-400",
  rejected: "bg-rose-500 dark:bg-rose-400",
  ghosted: "bg-neutral-400 dark:bg-neutral-600",
};

export const WORK_MODES = ["remote", "hybrid", "onsite"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "Onsite",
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
  final_interview: "Final Interview",
  offering_call: "Offering Call",
  follow_up: "Follow Up",
};

export const DOCUMENT_CATEGORIES = [
  "cv",
  "cover_letter",
  "portfolio",
  "other",
] as const;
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
    const wasSubmitted = Array.from(visited).some((s) =>
      SUBMITTED_STAGES.has(s)
    );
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

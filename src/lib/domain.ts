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
    "bg-black/[0.05] text-neutral-700 border-black/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:bg-white/[0.08] dark:text-neutral-300 dark:border-white/18 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  applied:
    "bg-blue-500/12 text-blue-800 border-blue-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-blue-400/16 dark:text-blue-200 dark:border-blue-400/30 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  screening:
    "bg-cyan-500/12 text-cyan-900 border-cyan-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-cyan-400/16 dark:text-cyan-200 dark:border-cyan-400/30 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  interview:
    "bg-amber-500/14 text-amber-900 border-amber-500/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-amber-400/18 dark:text-amber-200 dark:border-amber-400/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  offer:
    "bg-emerald-500/14 text-emerald-900 border-emerald-500/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-emerald-400/18 dark:text-emerald-200 dark:border-emerald-400/35 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  rejected:
    "bg-rose-500/12 text-rose-900 border-rose-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-rose-400/16 dark:text-rose-200 dark:border-rose-400/30 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  ghosted:
    "bg-neutral-500/12 text-neutral-600 border-neutral-500/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:bg-white/[0.06] dark:text-neutral-400 dark:border-white/15 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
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

const ALLOWED_DOC_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const ALLOWED_DOC_EXTENSIONS = [".pdf", ".doc", ".docx"];

/**
 * Hanya mengizinkan URL eksternal dengan skema http:// atau https://
 * untuk mencegah Stored XSS melalui skema javascript: atau data:.
 */
export function sanitizeHttpUrl(raw: unknown): string | null {
  const str = String(raw ?? "").trim();
  if (!str) return null;
  try {
    const parsed = new URL(str);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(raw: string | null | undefined): boolean {
  return Boolean(raw && sanitizeHttpUrl(raw));
}

/**
 * Memastikan target redirect pasca-login hanya menuju path internal aplikasi
 * untuk mencegah Open Redirect (misalnya //evil.com atau https://evil.com).
 */
export function sanitizeInternalNextPath(
  raw: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /[\r\n\t]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

/**
 * Memvalidasi ekstensi, MIME type, dan magic bytes header file dokumen CV.
 */
export function isAllowedDocumentUpload(
  fileName: string,
  mimeType: string,
  headerBytes?: Uint8Array
): boolean {
  const lowerName = fileName.trim().toLowerCase();
  const extMatch = ALLOWED_DOC_EXTENSIONS.find((ext) =>
    lowerName.endsWith(ext)
  );
  if (!extMatch) return false;
  if (!mimeType || !ALLOWED_DOC_MIME_TYPES.has(mimeType)) return false;

  if (headerBytes && headerBytes.length >= 4) {
    if (extMatch === ".pdf") {
      // %PDF
      return (
        headerBytes[0] === 0x25 &&
        headerBytes[1] === 0x50 &&
        headerBytes[2] === 0x44 &&
        headerBytes[3] === 0x46
      );
    }
    if (extMatch === ".docx") {
      // ZIP PK\x03\x04
      return (
        headerBytes[0] === 0x50 &&
        headerBytes[1] === 0x4b &&
        headerBytes[2] === 0x03 &&
        headerBytes[3] === 0x04
      );
    }
    if (extMatch === ".doc") {
      // OLE2 Compound Document D0 CF 11 E0
      return (
        headerBytes[0] === 0xd0 &&
        headerBytes[1] === 0xcf &&
        headerBytes[2] === 0x11 &&
        headerBytes[3] === 0xe0
      );
    }
  }

  return true;
}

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

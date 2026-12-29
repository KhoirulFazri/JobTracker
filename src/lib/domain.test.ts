import test from "node:test";
import assert from "node:assert/strict";
import {
  isActiveApplicationStatus,
  computePipelineAnalytics,
  findGhostedSuggestions,
  sanitizeHttpUrl,
  sanitizeInternalNextPath,
  isAllowedDocumentUpload,
  type AnalyticsApplicationInput,
  type StatusHistoryEntryInput,
  type ScheduleSummaryInput,
} from "./domain";

test("Definisi lamaran aktif mengecualikan Wishlist, Rejected, dan Ghosted", () => {
  assert.equal(isActiveApplicationStatus("wishlist"), false);
  assert.equal(isActiveApplicationStatus("rejected"), false);
  assert.equal(isActiveApplicationStatus("ghosted"), false);

  assert.equal(isActiveApplicationStatus("applied"), true);
  assert.equal(isActiveApplicationStatus("screening"), true);
  assert.equal(isActiveApplicationStatus("interview"), true);
  assert.equal(isActiveApplicationStatus("offer"), true);
});

test("Rasio interview dihitung dari riwayat status termasuk lamaran yang berakhir Rejected", () => {
  const now = new Date("2026-12-28T08:00:00Z");
  const apps: AnalyticsApplicationInput[] = [
    {
      id: "app-1",
      companyName: "PT Satu",
      position: "Frontend Engineer",
      status: "rejected", // Sempat interview lalu ditolak!
      lastActivityAt: now,
    },
    {
      id: "app-2",
      companyName: "PT Dua",
      position: "Fullstack Engineer",
      status: "ghosted", // Hanya applied lalu ghosted
      lastActivityAt: now,
    },
    {
      id: "app-3",
      companyName: "PT Tiga",
      position: "Backend Engineer",
      status: "offer", // Sampai offer
      lastActivityAt: now,
    },
    {
      id: "app-4",
      companyName: "PT Empat",
      position: "Staff Engineer",
      status: "wishlist", // Belum pernah melamar, tidak masuk pembagi rasio
      lastActivityAt: now,
    },
  ];

  const history: StatusHistoryEntryInput[] = [
    { applicationId: "app-1", fromStatus: null, toStatus: "applied", changedAt: now },
    { applicationId: "app-1", fromStatus: "applied", toStatus: "screening", changedAt: now },
    { applicationId: "app-1", fromStatus: "screening", toStatus: "interview", changedAt: now },
    { applicationId: "app-1", fromStatus: "interview", toStatus: "rejected", changedAt: now },
    { applicationId: "app-2", fromStatus: null, toStatus: "applied", changedAt: now },
    { applicationId: "app-2", fromStatus: "applied", toStatus: "ghosted", changedAt: now },
    { applicationId: "app-3", fromStatus: null, toStatus: "applied", changedAt: now },
    { applicationId: "app-3", fromStatus: "applied", toStatus: "interview", changedAt: now },
    { applicationId: "app-3", fromStatus: "interview", toStatus: "offer", changedAt: now },
    { applicationId: "app-4", fromStatus: null, toStatus: "wishlist", changedAt: now },
  ];

  const stats = computePipelineAnalytics(apps, history);

  assert.equal(stats.totalApplications, 4);
  assert.equal(stats.activeApplications, 1); // hanya app-3 (offer)
  assert.equal(stats.submittedApplications, 3); // app-1, app-2, app-3
  assert.equal(stats.everInterviewedCount, 2); // app-1 (meski akhirnya rejected) & app-3
  assert.equal(stats.interviewRatePercent, 66.7); // 2 / 3
  assert.equal(stats.rejectedCount, 1);
  assert.equal(stats.ghostedCount, 1);
});

test("Saran Ghosted muncul setelah >= 30 hari tanpa kabar dan tanpa jadwal mendatang", () => {
  const now = new Date("2026-12-28T08:00:00Z");
  const thirtyFiveDaysAgo = new Date("2026-11-23T08:00:00Z");
  const tenDaysAgo = new Date("2026-12-18T08:00:00Z");
  const tomorrow = new Date("2026-12-29T09:00:00Z");

  const apps: AnalyticsApplicationInput[] = [
    {
      id: "stale-app",
      companyName: "Acme Corp",
      position: "Product Engineer",
      status: "applied",
      lastActivityAt: thirtyFiveDaysAgo,
    },
    {
      id: "scheduled-app",
      companyName: "Beta Tech",
      position: "Platform Engineer",
      status: "interview",
      lastActivityAt: thirtyFiveDaysAgo,
    },
    {
      id: "fresh-app",
      companyName: "Gamma Studio",
      position: "UI Engineer",
      status: "screening",
      lastActivityAt: tenDaysAgo,
    },
  ];

  const schedules: ScheduleSummaryInput[] = [
    {
      id: "sched-1",
      applicationId: "scheduled-app",
      scheduledAt: tomorrow,
      completed: false,
    },
  ];

  const suggestions = findGhostedSuggestions(apps, schedules, now, 30);
  assert.equal(suggestions.length, 1);
  assert.equal(suggestions[0].applicationId, "stale-app");
  assert.equal(suggestions[0].daysWithoutUpdate, 35);
});

test("sanitizeHttpUrl hanya mengizinkan protokol http dan https", () => {
  assert.equal(
    sanitizeHttpUrl("https://linkedin.com/jobs/view/123"),
    "https://linkedin.com/jobs/view/123"
  );
  assert.equal(
    sanitizeHttpUrl("http://perusahaanjiniso.id"),
    "http://perusahaanjiniso.id/"
  );
  assert.equal(sanitizeHttpUrl(""), null);
  assert.equal(sanitizeHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeHttpUrl("data:text/html,hello"), null);
  assert.equal(sanitizeHttpUrl("not-a-url"), null);
});

test("sanitizeInternalNextPath menolak open redirect eksternal", () => {
  assert.equal(sanitizeInternalNextPath("/applications"), "/applications");
  assert.equal(sanitizeInternalNextPath(null), "/dashboard");
  assert.equal(sanitizeInternalNextPath("https://evil.example"), "/dashboard");
  assert.equal(sanitizeInternalNextPath("//evil.example"), "/dashboard");
  assert.equal(sanitizeInternalNextPath("/\\evil.example"), "/dashboard");
});

test("isAllowedDocumentUpload memvalidasi ekstensi, MIME, dan magic bytes", () => {
  const pdfMagic = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]); // %PDF-
  const htmlBytes = new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c]); // <html
  const docxMagic = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);

  assert.equal(
    isAllowedDocumentUpload("cv.pdf", "application/pdf", pdfMagic),
    true
  );
  assert.equal(
    isAllowedDocumentUpload(
      "resume.docx",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      docxMagic
    ),
    true
  );
  assert.equal(isAllowedDocumentUpload("cv.pdf", "", pdfMagic), false);
  assert.equal(
    isAllowedDocumentUpload("cv.pdf", "application/pdf", htmlBytes),
    false
  );
  assert.equal(
    isAllowedDocumentUpload("payload.html", "application/pdf", pdfMagic),
    false
  );
});

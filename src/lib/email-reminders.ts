import { Resend } from "resend";
import { and, eq, gt, isNull, lte } from "drizzle-orm";
import { metric } from "@vercel/functions";
import { getDb, isDatabaseConfigured } from "@/db";
import {
  applications,
  applicationSchedules,
  user,
} from "@/db/schema";
import { SCHEDULE_STAGE_LABELS } from "@/lib/domain";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getFromAddress() {
  return process.env.EMAIL_FROM || "LacakKarir <onboarding@resend.dev>";
}

function getAppBaseUrl() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export async function dispatchUpcomingScheduleReminders(
  executionId?: string
): Promise<{ checked: number; sent: number; skippedReason?: string }> {
  const startedAt = performance.now();

  if (!isDatabaseConfigured()) {
    return { checked: 0, sent: 0, skippedReason: "database_not_configured" };
  }

  const resend = getResendClient();
  if (!resend) {
    return { checked: 0, sent: 0, skippedReason: "resend_not_configured" };
  }

  const db = getDb();
  const now = new Date();
  const maxLookahead = new Date(now.getTime() + 72 * 60 * 60 * 1000);

  const candidates = await db
    .select({
      schedule: applicationSchedules,
      application: applications,
      owner: user,
    })
    .from(applicationSchedules)
    .innerJoin(
      applications,
      eq(applicationSchedules.applicationId, applications.id)
    )
    .innerJoin(user, eq(applicationSchedules.userId, user.id))
    .where(
      and(
        eq(applicationSchedules.completed, false),
        isNull(applicationSchedules.reminderSentAt),
        eq(user.emailRemindersEnabled, true),
        gt(applicationSchedules.scheduledAt, now),
        lte(applicationSchedules.scheduledAt, maxLookahead)
      )
    );

  let sentCount = 0;
  const baseUrl = getAppBaseUrl();

  for (const row of candidates) {
    const windowMs = row.owner.reminderHoursBefore * 60 * 60 * 1000;
    const msUntilSchedule = row.schedule.scheduledAt.getTime() - now.getTime();
    if (msUntilSchedule > windowMs) {
      continue;
    }

    const formattedTime = row.schedule.scheduledAt.toLocaleString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });

    const stageLabel = SCHEDULE_STAGE_LABELS[row.schedule.stage];
    const detailUrl = `${baseUrl}/applications/${row.application.id}`;

    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: [row.owner.email],
      subject: `Pengingat ${stageLabel}: ${row.application.companyName} (${row.application.position})`,
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
          <h2 style="margin: 0 0 8px;">Halo ${escapeHtml(row.owner.name)},</h2>
          <p style="margin: 0 0 16px; color: #475569;">
            Ini adalah pengingat jadwal mendatang untuk lamaran kerja kamu:
          </p>
          <div style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; background: #f8fafc;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #4f46e5;">
              ${escapeHtml(stageLabel)}
            </p>
            <h3 style="margin: 0 0 4px; font-size: 18px;">
              ${escapeHtml(row.schedule.title)}
            </h3>
            <p style="margin: 0 0 12px; font-weight: 600; color: #334155;">
              ${escapeHtml(row.application.companyName)} — ${escapeHtml(row.application.position)}
            </p>
            <p style="margin: 0 0 8px; font-size: 14px;">
              <strong>Waktu:</strong> ${escapeHtml(formattedTime)} WIB (${row.schedule.durationMinutes} menit)
            </p>
            ${
              row.schedule.locationOrLink
                ? `<p style="margin: 0 0 8px; font-size: 14px;"><strong>Lokasi / Link:</strong> ${escapeHtml(row.schedule.locationOrLink)}</p>`
                : ""
            }
            ${
              row.schedule.notes
                ? `<p style="margin: 0; font-size: 14px;"><strong>Catatan:</strong> ${escapeHtml(row.schedule.notes)}</p>`
                : ""
            }
          </div>
          <p style="margin: 20px 0 0;">
            <a href="${detailUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 600; padding: 10px 18px; border-radius: 8px;">
              Buka Detail Lamaran
            </a>
          </p>
        </div>
      `,
    });

    if (!error) {
      await db
        .update(applicationSchedules)
        .set({
          reminderSentAt: new Date(),
          lastExecutionId: executionId ?? null,
          updatedAt: new Date(),
        })
        .where(eq(applicationSchedules.id, row.schedule.id));
      sentCount += 1;
    }
  }

  metric("reminders.dispatched", sentCount, { outcome: "success" });
  metric("reminders.duration_ms", performance.now() - startedAt);

  return {
    checked: candidates.length,
    sent: sentCount,
  };
}

export async function sendTestReminderEmail(
  recipientEmail: string,
  recipientName: string
): Promise<{ ok: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    return {
      ok: false,
      error:
        "RESEND_API_KEY belum diatur di .env.local. Tambahkan API key Resend untuk mengirim email.",
    };
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: [recipientEmail],
    subject: "Tes Pengingat Email — LacakKarir Job Tracker",
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px;">
        <h2>Halo ${escapeHtml(recipientName)}!</h2>
        <p>Integrasi pengingat email <strong>LacakKarir</strong> sudah aktif. Kamu akan menerima email otomatis sebelum jadwal HR Screening, Technical Test, atau User Interview dimulai.</p>
      </div>
    `,
  });

  if (error) {
    metric("reminders.test_email", 1, { outcome: "error" });
    return { ok: false, error: error.message };
  }

  metric("reminders.test_email", 1, { outcome: "success" });
  return { ok: true };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

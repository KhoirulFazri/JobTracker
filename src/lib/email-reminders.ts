import { Resend } from "resend";
import { and, eq, gt, isNull, lte } from "drizzle-orm";
import { metric } from "@vercel/functions";
import { getDb, isDatabaseConfigured } from "@/db";
import { applications, applicationSchedules, user } from "@/db/schema";
import { SCHEDULE_STAGE_LABELS } from "@/lib/domain";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getFromAddress() {
  // shortcut: default onboarding@resend.dev hanya mengirim ke email pemilik akun Resend, verifikasi custom domain di Resend dan isi EMAIL_FROM untuk kirim ke semua user
  return process.env.EMAIL_FROM || "JobTracker <onboarding@resend.dev>";
}

function getAppBaseUrl() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export async function dispatchUpcomingScheduleReminders(
  executionId?: string,
  onlyUserId?: string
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
        lte(applicationSchedules.scheduledAt, maxLookahead),
        onlyUserId ? eq(applicationSchedules.userId, onlyUserId) : undefined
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
        <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #09090b; background: #ffffff;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #71717a;">
            JobTracker
          </p>
          <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em;">
            Halo ${escapeHtml(row.owner.name)},
          </h2>
          <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
            Berikut jadwal tahapan rekrutmen mendatang untuk lamaran kerja kamu.
          </p>
          <div style="border: 1px solid #e4e4e7; border-radius: 14px; padding: 20px; background: #fafafa;">
            <span style="display: inline-block; padding: 3px 10px; border-radius: 999px; border: 1px solid #d4d4d8; background: #ffffff; font-size: 11px; font-weight: 600; color: #18181b; margin-bottom: 10px;">
              ${escapeHtml(stageLabel)}
            </span>
            <h3 style="margin: 0 0 4px; font-size: 17px; font-weight: 600; color: #09090b;">
              ${escapeHtml(row.schedule.title)}
            </h3>
            <p style="margin: 0 0 14px; font-size: 14px; font-weight: 500; color: #52525b;">
              ${escapeHtml(row.application.companyName)} · ${escapeHtml(row.application.position)}
            </p>
            <p style="margin: 0 0 8px; font-size: 13px; color: #27272a;">
              <strong>Waktu:</strong> ${escapeHtml(formattedTime)} WIB (${row.schedule.durationMinutes} menit)
            </p>
            ${
              row.schedule.locationOrLink
                ? `<p style="margin: 0 0 8px; font-size: 13px; color: #27272a;"><strong>Lokasi / Link:</strong> ${escapeHtml(row.schedule.locationOrLink)}</p>`
                : ""
            }
            ${
              row.schedule.notes
                ? `<p style="margin: 0; font-size: 13px; color: #27272a;"><strong>Catatan:</strong> ${escapeHtml(row.schedule.notes)}</p>`
                : ""
            }
          </div>
          <p style="margin: 24px 0 0;">
            <a href="${detailUrl}" style="display: inline-block; background: #09090b; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 11px 18px; border-radius: 10px;">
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
        "RESEND_API_KEY belum diatur di environment. Tambahkan API key Resend untuk mengirim email.",
    };
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: [recipientEmail],
    subject: "Tes Pengingat Email: JobTracker",
    html: `
      <div style="font-family: Inter, system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #09090b;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #71717a;">
          JobTracker
        </p>
        <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 600;">Halo ${escapeHtml(recipientName)},</h2>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #52525b;">
          Integrasi pengingat email <strong>JobTracker</strong> sudah aktif. Kamu akan menerima email otomatis sebelum jadwal HR Screening, Technical Test, atau User Interview dimulai.
        </p>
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

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  url: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    metric("auth.email_sent", 1, { type: "reset_password", outcome: "skipped" });
    return;
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: [params.to],
    subject: "Reset Kata Sandi: JobTracker",
    html: `
      <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #09090b; background: #ffffff;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #71717a;">
          JobTracker
        </p>
        <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em;">
          Halo ${escapeHtml(params.name)},
        </h2>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
          Kami menerima permintaan untuk mengatur ulang kata sandi akun JobTracker kamu. Klik tombol di bawah untuk membuat kata sandi baru (berlaku selama 1 jam).
        </p>
        <p style="margin: 0 0 20px;">
          <a href="${escapeHtml(params.url)}" style="display: inline-block; background: #09090b; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 11px 18px; border-radius: 10px;">
            Buat Kata Sandi Baru
          </a>
        </p>
        <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #71717a;">
          Jika kamu tidak merasa meminta reset kata sandi, abaikan email ini. Kata sandi akun kamu tidak akan berubah.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("[auth-email] Gagal mengirim email reset sandi:", error.message);
    metric("auth.email_sent", 1, { type: "reset_password", outcome: "error" });
    return;
  }

  metric("auth.email_sent", 1, { type: "reset_password", outcome: "success" });
}

export async function sendEmailVerificationLink(params: {
  to: string;
  name: string;
  url: string;
}): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    metric("auth.email_sent", 1, { type: "verify_email", outcome: "skipped" });
    return;
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: [params.to],
    subject: "Verifikasi Email: JobTracker",
    html: `
      <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #09090b; background: #ffffff;">
        <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #71717a;">
          JobTracker
        </p>
        <h2 style="margin: 0 0 10px; font-size: 20px; font-weight: 600; letter-spacing: -0.02em;">
          Halo ${escapeHtml(params.name)},
        </h2>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
          Klik tombol di bawah untuk memverifikasi alamat email akun JobTracker kamu. Setelah terverifikasi, kamu juga dapat masuk langsung menggunakan akun Google dengan email yang sama.
        </p>
        <p style="margin: 0 0 20px;">
          <a href="${escapeHtml(params.url)}" style="display: inline-block; background: #09090b; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 11px 18px; border-radius: 10px;">
            Verifikasi Alamat Email
          </a>
        </p>
        <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #71717a;">
          Tautan verifikasi ini berlaku selama 1 jam.
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("[auth-email] Gagal mengirim email verifikasi:", error.message);
    metric("auth.email_sent", 1, { type: "verify_email", outcome: "error" });
    return;
  }

  metric("auth.email_sent", 1, { type: "verify_email", outcome: "success" });
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

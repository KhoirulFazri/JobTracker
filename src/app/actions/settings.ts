"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  sendTestReminderEmail,
  dispatchUpcomingScheduleReminders,
} from "@/lib/email-reminders";

export async function updatePreferencesAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const name = String(formData.get("name") ?? "").trim() || currentUser.name;
  const emailRemindersEnabled =
    formData.get("emailRemindersEnabled") === "on" ||
    formData.get("emailRemindersEnabled") === "true";

  const reminderHoursRaw = Number.parseInt(
    String(formData.get("reminderHoursBefore") ?? "24"),
    10
  );
  const reminderHoursBefore = [1, 3, 6, 12, 24, 48].includes(reminderHoursRaw)
    ? reminderHoursRaw
    : 24;

  const ghostedDaysRaw = Number.parseInt(
    String(formData.get("ghostedThresholdDays") ?? "30"),
    10
  );
  const ghostedThresholdDays =
    Number.isNaN(ghostedDaysRaw) || ghostedDaysRaw < 7 || ghostedDaysRaw > 180
      ? 30
      : ghostedDaysRaw;

  await db
    .update(user)
    .set({
      name,
      emailRemindersEnabled,
      reminderHoursBefore,
      ghostedThresholdDays,
      updatedAt: new Date(),
    })
    .where(eq(user.id, currentUser.id));

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  revalidatePath("/applications");
  revalidatePath("/schedules");
  return { ok: true };
}

export async function sendTestEmailAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const currentUser = await requireUser();
  return sendTestReminderEmail(currentUser.email, currentUser.name);
}

export async function runReminderCheckNowAction(): Promise<{
  ok: boolean;
  sent: number;
  error?: string;
}> {
  const currentUser = await requireUser();
  const res = await dispatchUpcomingScheduleReminders(
    "manual-trigger",
    currentUser.id
  );
  if (res.skippedReason === "resend_not_configured") {
    return {
      ok: false,
      sent: 0,
      error: "RESEND_API_KEY belum dikonfigurasi di .env.local.",
    };
  }
  revalidatePath("/schedules");
  return { ok: true, sent: res.sent };
}

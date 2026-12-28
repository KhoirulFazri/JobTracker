"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { metric } from "@vercel/functions";
import { getDb } from "@/db";
import { applications, applicationSchedules } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { SCHEDULE_STAGES, type ScheduleStage } from "@/lib/domain";

function parseStage(val: unknown): ScheduleStage {
  const str = String(val ?? "hr_screening") as ScheduleStage;
  return SCHEDULE_STAGES.includes(str) ? str : "hr_screening";
}

function revalidateSchedulePaths(applicationId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/schedules");
  revalidatePath("/applications");
  if (applicationId) {
    revalidatePath(`/applications/${applicationId}`);
  }
}

export async function createScheduleAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const applicationId = String(formData.get("applicationId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const scheduledAtRaw = String(formData.get("scheduledAt") ?? "").trim();

  if (!applicationId || !title || !scheduledAtRaw) {
    return {
      ok: false,
      error: "Lamaran, judul jadwal, dan waktu wajib diisi.",
    };
  }

  const scheduledAt = new Date(scheduledAtRaw);
  if (Number.isNaN(scheduledAt.getTime())) {
    return { ok: false, error: "Format tanggal dan jam tidak valid." };
  }

  const app = await db.query.applications.findFirst({
    where: and(
      eq(applications.id, applicationId),
      eq(applications.userId, currentUser.id)
    ),
  });
  if (!app) {
    return { ok: false, error: "Lamaran tidak ditemukan." };
  }

  const stage = parseStage(formData.get("stage"));
  const durationRaw = Number.parseInt(
    String(formData.get("durationMinutes") ?? "60"),
    10
  );
  const durationMinutes =
    Number.isNaN(durationRaw) || durationRaw <= 0 ? 60 : durationRaw;

  const now = new Date();
  await db.insert(applicationSchedules).values({
    id: crypto.randomUUID(),
    applicationId,
    userId: currentUser.id,
    stage,
    title,
    scheduledAt,
    durationMinutes,
    locationOrLink:
      String(formData.get("locationOrLink") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
    completed: false,
    createdAt: now,
    updatedAt: now,
  });

  // Update lastActivityAt di lamaran agar tidak disarankan Ghosted
  await db
    .update(applications)
    .set({ lastActivityAt: now, updatedAt: now })
    .where(eq(applications.id, applicationId));

  metric("schedules.created", 1, { stage, outcome: "success" });

  revalidateSchedulePaths(applicationId);
  return { ok: true };
}

export async function toggleScheduleCompletedAction(
  scheduleId: string,
  completed: boolean
): Promise<{ ok: boolean }> {
  const currentUser = await requireUser();
  const db = getDb();

  const existing = await db.query.applicationSchedules.findFirst({
    where: and(
      eq(applicationSchedules.id, scheduleId),
      eq(applicationSchedules.userId, currentUser.id)
    ),
  });
  if (!existing) return { ok: false };

  const now = new Date();
  await db
    .update(applicationSchedules)
    .set({ completed, updatedAt: now })
    .where(eq(applicationSchedules.id, scheduleId));

  await db
    .update(applications)
    .set({ lastActivityAt: now, updatedAt: now })
    .where(eq(applications.id, existing.applicationId));

  revalidateSchedulePaths(existing.applicationId);
  return { ok: true };
}

export async function deleteScheduleAction(
  scheduleId: string
): Promise<{ ok: boolean }> {
  const currentUser = await requireUser();
  const db = getDb();

  const existing = await db.query.applicationSchedules.findFirst({
    where: and(
      eq(applicationSchedules.id, scheduleId),
      eq(applicationSchedules.userId, currentUser.id)
    ),
  });

  if (existing) {
    await db
      .delete(applicationSchedules)
      .where(eq(applicationSchedules.id, scheduleId));
    revalidateSchedulePaths(existing.applicationId);
  }

  return { ok: true };
}

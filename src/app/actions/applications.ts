"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { metric } from "@vercel/functions";
import { getDb } from "@/db";
import {
  applications,
  applicationStatusHistory,
  applicationContacts,
  documents,
} from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  APPLICATION_STATUSES,
  WORK_MODES,
  sanitizeHttpUrl,
  type ApplicationStatus,
  type WorkMode,
} from "@/lib/domain";

function parseStatus(val: unknown): ApplicationStatus {
  const str = String(val ?? "applied") as ApplicationStatus;
  return APPLICATION_STATUSES.includes(str) ? str : "applied";
}

function parseWorkMode(val: unknown): WorkMode {
  const str = String(val ?? "hybrid") as WorkMode;
  return WORK_MODES.includes(str) ? str : "hybrid";
}

function parseOptionalInt(val: FormDataEntryValue | null): number | null {
  if (!val) return null;
  const cleaned = String(val).replace(/[^\d]/g, "");
  if (!cleaned) return null;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function revalidateAppPaths(applicationId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/applications");
  revalidatePath("/schedules");
  if (applicationId) {
    revalidatePath(`/applications/${applicationId}`);
  }
}

export async function createApplicationAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string; id?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const companyName = String(formData.get("companyName") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  if (!companyName || !position) {
    return { ok: false, error: "Nama perusahaan dan posisi wajib diisi." };
  }

  const status = parseStatus(formData.get("status"));
  const workMode = parseWorkMode(formData.get("workMode"));

  const now = new Date();
  const id = crypto.randomUUID();
  const documentIdRaw = String(formData.get("documentId") ?? "").trim();
  const jobUrlRaw = String(formData.get("jobUrl") ?? "").trim();
  const jobUrl = sanitizeHttpUrl(jobUrlRaw);
  if (jobUrlRaw && !jobUrl) {
    return {
      ok: false,
      error: "URL lowongan harus diawali http:// atau https://.",
    };
  }

  let verifiedDocumentId: string | null = null;
  if (documentIdRaw) {
    const ownedDoc = await db.query.documents.findFirst({
      where: and(
        eq(documents.id, documentIdRaw),
        eq(documents.userId, currentUser.id)
      ),
      columns: { id: true },
    });
    if (!ownedDoc) {
      return { ok: false, error: "Dokumen CV tidak ditemukan." };
    }
    verifiedDocumentId = ownedDoc.id;
  }

  await db.insert(applications).values({
    id,
    userId: currentUser.id,
    companyName,
    position,
    status,
    workMode,
    location: String(formData.get("location") ?? "").trim() || null,
    jobUrl,
    source: String(formData.get("source") ?? "").trim() || null,
    salaryMin: parseOptionalInt(formData.get("salaryMin")),
    salaryMax: parseOptionalInt(formData.get("salaryMax")),
    currency: String(formData.get("currency") ?? "IDR").trim() || "IDR",
    notes: String(formData.get("notes") ?? "").trim() || null,
    documentId: verifiedDocumentId,
    appliedAt: status === "wishlist" ? null : now,
    lastActivityAt: now,
    createdAt: now,
    updatedAt: now,
  });

  // Simpan riwayat status sejak awal lamaran dibuat
  await db.insert(applicationStatusHistory).values({
    id: crypto.randomUUID(),
    applicationId: id,
    userId: currentUser.id,
    fromStatus: null,
    toStatus: status,
    note: "Lamaran dibuat",
    changedAt: now,
  });

  metric("applications.created", 1, {
    outcome: "success",
    status,
    plan: currentUser.plan,
  });

  revalidateAppPaths(id);
  return { ok: true, id };
}

export async function updateApplicationStatusAction(params: {
  applicationId: string;
  toStatus: ApplicationStatus;
  note?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const existing = await db.query.applications.findFirst({
    where: and(
      eq(applications.id, params.applicationId),
      eq(applications.userId, currentUser.id)
    ),
  });

  if (!existing) {
    return { ok: false, error: "Lamaran tidak ditemukan." };
  }

  const toStatus = parseStatus(params.toStatus);
  if (existing.status === toStatus) {
    return { ok: true };
  }

  const now = new Date();
  await db
    .update(applications)
    .set({
      status: toStatus,
      appliedAt:
        existing.appliedAt ?? (toStatus !== "wishlist" ? now : null),
      lastActivityAt: now,
      ghostedSnoozedUntil: null,
      updatedAt: now,
    })
    .where(
      and(
        eq(applications.id, existing.id),
        eq(applications.userId, currentUser.id)
      )
    );

  await db.insert(applicationStatusHistory).values({
    id: crypto.randomUUID(),
    applicationId: existing.id,
    userId: currentUser.id,
    fromStatus: existing.status,
    toStatus,
    note: params.note?.trim() || null,
    changedAt: now,
  });

  metric("applications.status_changed", 1, {
    to_status: toStatus,
    outcome: "success",
  });

  revalidateAppPaths(existing.id);
  return { ok: true };
}

export async function updateApplicationDetailsAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const applicationId = String(formData.get("applicationId") ?? "");
  const existing = await db.query.applications.findFirst({
    where: and(
      eq(applications.id, applicationId),
      eq(applications.userId, currentUser.id)
    ),
  });

  if (!existing) {
    return { ok: false, error: "Lamaran tidak ditemukan." };
  }

  const companyName = String(formData.get("companyName") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  if (!companyName || !position) {
    return { ok: false, error: "Nama perusahaan dan posisi wajib diisi." };
  }

  const toStatus = parseStatus(formData.get("status") ?? existing.status);
  const statusChanged = existing.status !== toStatus;

  const now = new Date();
  const documentIdRaw = String(formData.get("documentId") ?? "").trim();
  const jobUrlRaw = String(formData.get("jobUrl") ?? "").trim();
  const jobUrl = sanitizeHttpUrl(jobUrlRaw);
  if (jobUrlRaw && !jobUrl) {
    return {
      ok: false,
      error: "URL lowongan harus diawali http:// atau https://.",
    };
  }

  let verifiedDocumentId: string | null = null;
  if (documentIdRaw) {
    const ownedDoc = await db.query.documents.findFirst({
      where: and(
        eq(documents.id, documentIdRaw),
        eq(documents.userId, currentUser.id)
      ),
      columns: { id: true },
    });
    if (!ownedDoc) {
      return { ok: false, error: "Dokumen CV tidak ditemukan." };
    }
    verifiedDocumentId = ownedDoc.id;
  }

  await db
    .update(applications)
    .set({
      companyName,
      position,
      status: toStatus,
      workMode: parseWorkMode(formData.get("workMode")),
      location: String(formData.get("location") ?? "").trim() || null,
      jobUrl,
      source: String(formData.get("source") ?? "").trim() || null,
      salaryMin: parseOptionalInt(formData.get("salaryMin")),
      salaryMax: parseOptionalInt(formData.get("salaryMax")),
      currency: String(formData.get("currency") ?? "IDR").trim() || "IDR",
      notes: String(formData.get("notes") ?? "").trim() || null,
      documentId: verifiedDocumentId,
      appliedAt:
        existing.appliedAt ?? (toStatus !== "wishlist" ? now : null),
      lastActivityAt: now,
      updatedAt: now,
    })
    .where(
      and(
        eq(applications.id, existing.id),
        eq(applications.userId, currentUser.id)
      )
    );

  if (statusChanged) {
    const statusNote = String(formData.get("statusNote") ?? "").trim();
    await db.insert(applicationStatusHistory).values({
      id: crypto.randomUUID(),
      applicationId: existing.id,
      userId: currentUser.id,
      fromStatus: existing.status,
      toStatus,
      note: statusNote || "Diperbarui dari detail lamaran",
      changedAt: now,
    });
  }

  revalidateAppPaths(existing.id);
  return { ok: true };
}

export async function deleteApplicationAction(
  applicationId: string
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  await db
    .delete(applications)
    .where(
      and(
        eq(applications.id, applicationId),
        eq(applications.userId, currentUser.id)
      )
    );

  revalidateAppPaths();
  return { ok: true };
}

export async function snoozeGhostedSuggestionAction(
  applicationId: string,
  days = 14
): Promise<{ ok: boolean }> {
  const currentUser = await requireUser();
  const db = getDb();

  const snoozeUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  await db
    .update(applications)
    .set({
      ghostedSnoozedUntil: snoozeUntil,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(applications.id, applicationId),
        eq(applications.userId, currentUser.id)
      )
    );

  revalidateAppPaths(applicationId);
  return { ok: true };
}

export async function addContactAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const applicationId = String(formData.get("applicationId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!applicationId || !name) {
    return { ok: false, error: "Nama kontak wajib diisi." };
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

  const linkedinUrlRaw = String(formData.get("linkedinUrl") ?? "").trim();
  const linkedinUrl = sanitizeHttpUrl(linkedinUrlRaw);
  if (linkedinUrlRaw && !linkedinUrl) {
    return {
      ok: false,
      error: "URL LinkedIn harus diawali http:// atau https://.",
    };
  }

  await db.insert(applicationContacts).values({
    id: crypto.randomUUID(),
    applicationId,
    userId: currentUser.id,
    name,
    role: String(formData.get("role") ?? "").trim() || null,
    email: String(formData.get("email") ?? "").trim() || null,
    phone: String(formData.get("phone") ?? "").trim() || null,
    linkedinUrl,
  });

  revalidateAppPaths(applicationId);
  return { ok: true };
}

export async function deleteContactAction(
  contactId: string,
  applicationId: string
): Promise<{ ok: boolean }> {
  const currentUser = await requireUser();
  const db = getDb();

  await db
    .delete(applicationContacts)
    .where(
      and(
        eq(applicationContacts.id, contactId),
        eq(applicationContacts.userId, currentUser.id)
      )
    );

  revalidateAppPaths(applicationId);
  return { ok: true };
}

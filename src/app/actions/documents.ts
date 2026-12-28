"use server";

import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { metric } from "@vercel/functions";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import {
  DOCUMENT_CATEGORIES,
  type DocumentCategory,
} from "@/lib/domain";

// shortcut: upload via Server Action dibatasi 4 MB sesuai batas body Vercel Function (4.5 MB), upgrade ke @vercel/blob/client upload jika butuh file > 4 MB
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function parseCategory(val: unknown): DocumentCategory {
  const str = String(val ?? "cv") as DocumentCategory;
  return DOCUMENT_CATEGORIES.includes(str) ? str : "cv";
}

export async function uploadDocumentAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    return {
      ok: false,
      error:
        "Vercel Blob belum dikonfigurasi. Isi BLOB_READ_WRITE_TOKEN di .env.local atau hubungkan Vercel Blob store.",
    };
  }

  const label = String(formData.get("label") ?? "").trim();
  const category = parseCategory(formData.get("category"));
  const file = formData.get("file");

  if (!label) {
    return { ok: false, error: "Nama versi dokumen wajib diisi." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Pilih file PDF atau DOCX terlebih dahulu." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "Ukuran file maksimal 4 MB." };
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      error: "Format file harus PDF atau Word (.doc / .docx).",
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const targetPath = `vault/${currentUser.id}/${Date.now()}-${safeName}`;

  let uploadedUrl: string;
  let uploadedPathname: string;

  try {
    const res = await put(targetPath, file, {
      access: "private",
      addRandomSuffix: true,
      contentType: file.type || "application/pdf",
    });
    uploadedUrl = res.url;
    uploadedPathname = res.pathname;
  } catch {
    // Fallback otomatis bila user membuat Vercel Blob store bertipe public
    try {
      const res = await put(targetPath, file, {
        access: "public",
        addRandomSuffix: true,
        contentType: file.type || "application/pdf",
      });
      uploadedUrl = res.url;
      uploadedPathname = res.pathname;
    } catch (err) {
      metric("documents.uploaded", 1, {
        outcome: "error",
        plan: currentUser.plan,
      });
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Gagal mengunggah ke Vercel Blob: ${err.message}`
            : "Gagal mengunggah dokumen.",
      };
    }
  }

  await db.insert(documents).values({
    id: crypto.randomUUID(),
    userId: currentUser.id,
    label,
    category,
    fileName: file.name,
    blobUrl: uploadedUrl,
    blobPathname: uploadedPathname,
    mimeType: file.type || "application/pdf",
    sizeBytes: file.size,
  });

  metric("documents.uploaded", 1, {
    outcome: "success",
    category,
    plan: currentUser.plan,
  });

  revalidatePath("/documents");
  revalidatePath("/applications");
  return { ok: true };
}

export async function deleteDocumentAction(
  documentId: string
): Promise<{ ok: boolean; error?: string }> {
  const currentUser = await requireUser();
  const db = getDb();

  const doc = await db.query.documents.findFirst({
    where: and(
      eq(documents.id, documentId),
      eq(documents.userId, currentUser.id)
    ),
  });

  if (!doc) {
    return { ok: false, error: "Dokumen tidak ditemukan." };
  }

  try {
    if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
      await del(doc.blobUrl);
    }
  } catch {
    // Lanjutkan penghapusan metadata DB bila blob sudah tidak ada di storage
  }

  await db.delete(documents).where(eq(documents.id, doc.id));

  revalidatePath("/documents");
  revalidatePath("/applications");
  return { ok: true };
}

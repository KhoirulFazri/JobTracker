"use client";

import { useState, useTransition } from "react";
import {
  FileText,
  Upload,
  Trash2,
  ExternalLink,
  Loader2,
  Briefcase,
} from "lucide-react";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_CATEGORY_LABELS,
  type DocumentCategory,
} from "@/lib/domain";
import {
  uploadDocumentAction,
  deleteDocumentAction,
} from "@/app/actions/documents";

export interface DocumentItemView {
  id: string;
  label: string;
  category: DocumentCategory;
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  linkedApplicationsCount: number;
}

export function DocumentsManager({
  documents,
  blobConfigured,
}: {
  documents: DocumentItemView[];
  blobConfigured: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const inputClass =
    "w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-900 dark:focus:border-zinc-300 transition";

  function handleUpload(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await uploadDocumentAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Gagal mengunggah dokumen.");
      }
    });
  }

  function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Upload Form */}
      <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 h-fit shadow-2xs">
        <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
          <Upload className="h-4 w-4 text-zinc-500" />
          Unggah Dokumen Baru
        </h2>
        <p className="text-xs text-zinc-500 mt-1 tabular-nums">
          {documents.length} dokumen tersimpan · Tanpa batas jumlah dokumen.
        </p>

        {!blobConfigured ? (
          <div className="mt-4 p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
            <code>BLOB_READ_WRITE_TOKEN</code> belum diisi di environment.
            Hubungkan Vercel Blob agar fitur unggah aktif.
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <form action={handleUpload} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Label Versi Dokumen *
            </label>
            <input
              name="label"
              required
              placeholder="Contoh: CV Fullstack Engineer v4 (2026)"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Kategori
            </label>
            <select name="category" defaultValue="cv" className={inputClass}>
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {DOCUMENT_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              File PDF / Word (maks. 4 MB) *
            </label>
            <input
              name="file"
              type="file"
              required
              accept=".pdf,.doc,.docx,application/pdf"
              className="w-full text-xs text-zinc-600 dark:text-zinc-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-zinc-200 dark:file:border-zinc-800 file:font-medium file:bg-zinc-100 file:text-zinc-900 dark:file:bg-zinc-800 dark:file:text-zinc-100 hover:file:bg-zinc-200 transition"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || !blobConfigured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 disabled:opacity-50 font-medium py-2.5 text-sm transition"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isPending ? "Mengunggah..." : "Simpan Dokumen"}
          </button>
        </form>
      </div>

      {/* Document List */}
      <div className="lg:col-span-2 space-y-3">
        {documents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/30 p-12 text-center">
            <FileText className="h-8 w-8 text-zinc-400 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Belum ada CV atau Cover Letter di Document Vault.
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Unggah versi CV kamu lalu tautkan ke masing-masing lamaran kerja.
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="h-10 w-10 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">
                      {doc.label}
                    </h3>
                    <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300">
                      {DOCUMENT_CATEGORY_LABELS[doc.category]}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 truncate mt-0.5 tabular-nums">
                    {doc.fileName} · {formatBytes(doc.sizeBytes)} · Diunggah{" "}
                    {new Date(doc.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-1.5 tabular-nums">
                    <Briefcase className="h-3.5 w-3.5 text-zinc-400" />
                    Ditautkan pada {doc.linkedApplicationsCount} lamaran
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/api/documents/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka
                </a>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    if (!confirm(`Hapus dokumen "${doc.label}"?`)) return;
                    startTransition(async () => {
                      await deleteDocumentAction(doc.id);
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

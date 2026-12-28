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
    "w-full rounded-xl glass-subtle px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 transition";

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
      <div className="rounded-2xl glass-panel p-5 sm:p-6 h-fit">
        <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
          <Upload className="h-4 w-4 text-neutral-500" />
          Unggah Dokumen Baru
        </h2>
        <p className="text-xs text-neutral-500 mt-1 tabular-nums">
          {documents.length} dokumen tersimpan · Tanpa batas jumlah dokumen.
        </p>

        {!blobConfigured ? (
          <div className="mt-4 p-3 rounded-xl glass-subtle border border-black/20 dark:border-white/20 text-xs text-neutral-700 dark:text-neutral-300">
            <code>BLOB_READ_WRITE_TOKEN</code> belum diisi di environment.
            Hubungkan Vercel Blob agar fitur unggah aktif.
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 p-3 rounded-xl border border-black/30 dark:border-white/30 bg-black/[0.06] dark:bg-white/[0.08] text-xs font-medium">
            {error}
          </div>
        ) : null}

        <form action={handleUpload} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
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
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Kategori
            </label>
            <select name="category" defaultValue="cv" className={inputClass}>
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option
                  key={cat}
                  value={cat}
                  className="bg-white text-black dark:bg-neutral-950 dark:text-white"
                >
                  {DOCUMENT_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              File PDF / Word (maks. 4 MB) *
            </label>
            <input
              name="file"
              type="file"
              required
              accept=".pdf,.doc,.docx,application/pdf"
              className="w-full text-xs text-neutral-600 dark:text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-black/15 dark:file:border-white/15 file:font-medium file:bg-black/[0.05] file:text-black dark:file:bg-white/[0.08] dark:file:text-white hover:file:bg-black/10 dark:hover:file:bg-white/15 transition"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || !blobConfigured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-50 font-medium py-2.5 text-sm transition"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isPending ? "Mengunggah..." : "Simpan Dokumen"}
          </button>
        </form>
      </div>

      {/* Document List */}
      <div className="lg:col-span-2 space-y-3">
        {documents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/20 dark:border-white/20 glass-subtle p-12 text-center">
            <FileText className="h-8 w-8 text-neutral-400 mx-auto mb-2.5" />
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Belum ada CV atau Cover Letter di Document Vault.
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Unggah versi CV kamu lalu tautkan ke masing-masing lamaran kerja.
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl glass-panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="h-10 w-10 rounded-xl glass-subtle text-black dark:text-white flex items-center justify-center shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">
                      {doc.label}
                    </h3>
                    <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-neutral-700 dark:text-neutral-300">
                      {DOCUMENT_CATEGORY_LABELS[doc.category]}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 truncate mt-0.5 tabular-nums">
                    {doc.fileName} · {formatBytes(doc.sizeBytes)} · Diunggah{" "}
                    {new Date(doc.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 mt-1.5 tabular-nums">
                    <Briefcase className="h-3.5 w-3.5 text-neutral-500" />
                    Ditautkan pada {doc.linkedApplicationsCount} lamaran
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/api/documents/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition"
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
                  className="inline-flex items-center gap-1 text-xs font-medium px-3 py-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition"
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

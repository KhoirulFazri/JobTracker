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
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 h-fit">
        <h2 className="font-bold text-base flex items-center gap-2">
          <Upload className="h-4 w-4 text-blue-600" />
          Unggah Dokumen Baru
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {documents.length} dokumen tersimpan · Gratis tanpa batas jumlah
          dokumen.
        </p>

        {!blobConfigured ? (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
            <code>BLOB_READ_WRITE_TOKEN</code> belum diisi di{" "}
            <code>.env.local</code>. Tambahkan token Vercel Blob agar upload file
            aktif.
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <form action={handleUpload} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Label Versi Dokumen *
            </label>
            <input
              name="label"
              required
              placeholder="Contoh: CV Fullstack Engineer v4 (2026)"
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Kategori</label>
            <select
              name="category"
              defaultValue="cv"
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {DOCUMENT_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              File PDF / Word (maks. 4 MB) *
            </label>
            <input
              name="file"
              type="file"
              required
              accept=".pdf,.doc,.docx,application/pdf"
              className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:font-semibold file:bg-blue-50 file:text-blue-700 dark:file:bg-blue-950 dark:file:text-blue-300"
            />
          </div>

          <button
            type="submit"
            disabled={isPending || !blobConfigured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 text-sm transition"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isPending ? "Mengunggah..." : "Simpan ke Document Vault"}
          </button>
        </form>
      </div>

      {/* Document List */}
      <div className="lg:col-span-2 space-y-3">
        {documents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 p-12 text-center">
            <FileText className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">
              Belum ada CV atau Cover Letter di Document Vault.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Unggah versi CV kamu lalu tautkan ke masing-masing lamaran kerja.
            </p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-sm truncate">{doc.label}</h3>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                      {DOCUMENT_CATEGORY_LABELS[doc.category]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {doc.fileName} · {formatBytes(doc.sizeBytes)} · Diunggah{" "}
                    {new Date(doc.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 mt-1.5">
                    <Briefcase className="h-3.5 w-3.5" />
                    Dipakai di {doc.linkedApplicationsCount} lamaran
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/api/documents/${doc.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 transition"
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
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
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

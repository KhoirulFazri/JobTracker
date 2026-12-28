"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ExternalLink,
  CalendarClock,
  FileText,
  MapPin,
  Kanban,
  List,
  X,
  Loader2,
} from "lucide-react";
import {
  APPLICATION_STATUSES,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  isActiveApplicationStatus,
  type ApplicationStatus,
  type WorkMode,
} from "@/lib/domain";
import {
  createApplicationAction,
  updateApplicationStatusAction,
} from "@/app/actions/applications";

export interface PipelineCardItem {
  id: string;
  companyName: string;
  position: string;
  status: ApplicationStatus;
  workMode: WorkMode;
  location: string | null;
  jobUrl: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  documentLabel: string | null;
  nextScheduleTitle: string | null;
  nextScheduleAt: string | null;
  lastActivityAt: string;
}

export interface DocumentOption {
  id: string;
  label: string;
  category: string;
}

export function PipelineBoard({
  initialItems,
  documents,
}: {
  initialItems: PipelineCardItem[];
  documents: DocumentOption[];
}) {
  const [query, setQuery] = useState("");
  const [mobileFilter, setMobileFilter] = useState<ApplicationStatus | "all" | "active">("all");
  const [desktopView, setDesktopView] = useState<"kanban" | "list">("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<ApplicationStatus | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredItems = initialItems.filter((item) => {
    const q = query.trim().toLowerCase();
    if (
      q &&
      !item.companyName.toLowerCase().includes(q) &&
      !item.position.toLowerCase().includes(q) &&
      !(item.location ?? "").toLowerCase().includes(q)
    ) {
      return false;
    }
    if (mobileFilter === "active") {
      return isActiveApplicationStatus(item.status);
    }
    if (mobileFilter !== "all") {
      return item.status === mobileFilter;
    }
    return true;
  });

  function handleStatusChange(applicationId: string, toStatus: ApplicationStatus) {
    setErrorBanner(null);
    startTransition(async () => {
      const res = await updateApplicationStatusAction({
        applicationId,
        toStatus,
      });
      if (!res.ok && res.error) {
        setErrorBanner(res.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perusahaan, posisi, atau kota..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden lg:inline-flex rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setDesktopView("kanban")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                desktopView === "kanban"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setDesktopView("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                desktopView === "list"
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 dark:text-zinc-400"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Daftar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 text-sm shadow-xs transition"
          >
            <Plus className="h-4 w-4" />
            Tambah Lamaran
          </button>
        </div>
      </div>

      {/* Filter Pills (Mobile + List View) */}
      <div
        className={`flex items-center gap-1.5 overflow-x-auto pb-1 ${
          desktopView === "kanban" ? "lg:hidden" : ""
        }`}
      >
        <FilterPill
          active={mobileFilter === "all"}
          onClick={() => setMobileFilter("all")}
          label={`Semua (${initialItems.length})`}
        />
        <FilterPill
          active={mobileFilter === "active"}
          onClick={() => setMobileFilter("active")}
          label={`Aktif (${initialItems.filter((i) => isActiveApplicationStatus(i.status)).length})`}
        />
        {APPLICATION_STATUSES.map((st) => (
          <FilterPill
            key={st}
            active={mobileFilter === st}
            onClick={() => setMobileFilter(st)}
            label={`${STATUS_LABELS[st]} (${initialItems.filter((i) => i.status === st).length})`}
          />
        ))}
      </div>

      {errorBanner ? (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm flex items-center justify-between gap-2">
          <span>{errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Desktop Kanban Board */}
      {desktopView === "kanban" ? (
        <div className="hidden lg:grid lg:grid-cols-7 gap-3 items-start overflow-x-auto pb-3">
          {APPLICATION_STATUSES.map((status) => {
            const colItems = initialItems.filter((item) => {
              const q = query.trim().toLowerCase();
              if (
                q &&
                !item.companyName.toLowerCase().includes(q) &&
                !item.position.toLowerCase().includes(q)
              ) {
                return false;
              }
              return item.status === status;
            });

            const isDropTarget = dragOverStatus === status;

            return (
              <div
                key={status}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStatus !== status) setDragOverStatus(status);
                }}
                onDragLeave={() => setDragOverStatus(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStatus(null);
                  if (draggedId) {
                    handleStatusChange(draggedId, status);
                    setDraggedId(null);
                  }
                }}
                className={`rounded-2xl border p-2.5 min-h-[420px] transition ${
                  isDropTarget
                    ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/20"
                    : "border-slate-200 dark:border-zinc-800 bg-slate-100/70 dark:bg-zinc-900/50"
                }`}
              >
                <div className="flex items-center justify-between px-1.5 py-1 mb-2.5">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[status]}`}
                  >
                    {STATUS_LABELS[status]}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colItems.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedId(item.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverStatus(null);
                      }}
                      className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs cursor-grab active:cursor-grabbing hover:border-blue-400 transition"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <Link
                          href={`/applications/${item.id}`}
                          className="font-semibold text-sm hover:text-blue-600 leading-snug line-clamp-2"
                        >
                          {item.position}
                        </Link>
                        {item.jobUrl ? (
                          <a
                            href={item.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-400 hover:text-blue-600 shrink-0"
                            title="Buka link lowongan"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </div>
                      <p className="text-xs font-medium text-slate-600 dark:text-zinc-400 mt-0.5 truncate">
                        {item.companyName}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1 text-[10px] text-slate-500">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">
                          {WORK_MODE_LABELS[item.workMode]}
                        </span>
                        {item.documentLabel ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 truncate max-w-full">
                            <FileText className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{item.documentLabel}</span>
                          </span>
                        ) : null}
                      </div>

                      {item.nextScheduleAt ? (
                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                          <CalendarClock className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            {new Date(item.nextScheduleAt).toLocaleDateString(
                              "id-ID",
                              { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
                            )}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Mobile Cards & Desktop List View */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-3 ${
          desktopView === "kanban" ? "lg:hidden" : ""
        }`}
      >
        {filteredItems.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 dark:border-zinc-800 p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-zinc-400">
              Belum ada lamaran pada filter ini.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
            >
              <Plus className="h-4 w-4" />
              Tambah lamaran pertama kamu
            </button>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col justify-between gap-3 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/applications/${item.id}`}
                      className="text-base font-bold hover:text-blue-600 block truncate"
                    >
                      {item.position}
                    </Link>
                    <p className="text-sm font-medium text-slate-600 dark:text-zinc-400 truncate">
                      {item.companyName}
                    </p>
                  </div>

                  <select
                    aria-label="Ubah status lamaran"
                    disabled={isPending}
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(
                        item.id,
                        e.target.value as ApplicationStatus
                      )
                    }
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${STATUS_BADGE_CLASSES[item.status]}`}
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option
                        key={st}
                        value={st}
                        className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-zinc-100"
                      >
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800">
                    {WORK_MODE_LABELS[item.workMode]}
                  </span>
                  {item.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </span>
                  ) : null}
                  {item.documentLabel ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <FileText className="h-3.5 w-3.5" />
                      {item.documentLabel}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                {item.nextScheduleAt ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-indigo-600 dark:text-indigo-400">
                    <CalendarClock className="h-3.5 w-3.5" />
                    {item.nextScheduleTitle} ·{" "}
                    {new Date(item.nextScheduleAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                ) : (
                  <span className="text-slate-400">
                    Update{" "}
                    {new Date(item.lastActivityAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                )}

                <Link
                  href={`/applications/${item.id}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Detail →
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Application Modal */}
      {isModalOpen ? (
        <AddApplicationModal
          documents={documents}
          onClose={() => setIsModalOpen(false)}
        />
      ) : null}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
        active
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400"
      }`}
    >
      {label}
    </button>
  );
}

function AddApplicationModal({
  documents,
  onClose,
}: {
  documents: DocumentOption[];
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createApplicationAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Gagal menyimpan lamaran.");
        return;
      }
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-5 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Tambah Lamaran Baru</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        ) : null}

        <form action={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Perusahaan *
              </label>
              <input
                name="companyName"
                required
                placeholder="Tokopedia / Traveloka"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Posisi *
              </label>
              <input
                name="position"
                required
                placeholder="Software Engineer"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Status Awal
              </label>
              <select
                name="status"
                defaultValue="applied"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Sistem Kerja
              </label>
              <select
                name="workMode"
                defaultValue="hybrid"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
              >
                {WORK_MODES.map((wm) => (
                  <option key={wm} value={wm}>
                    {WORK_MODE_LABELS[wm]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Lokasi / Kota
              </label>
              <input
                name="location"
                placeholder="Jakarta / Remote"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Sumber Lowongan
              </label>
              <input
                name="source"
                placeholder="LinkedIn, Glints, Referral..."
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              URL Lowongan
            </label>
            <input
              name="jobUrl"
              type="url"
              placeholder="https://linkedin.com/jobs/view/..."
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Gaji Min (IDR)
              </label>
              <input
                name="salaryMin"
                type="number"
                placeholder="12000000"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Gaji Max (IDR)
              </label>
              <input
                name="salaryMax"
                type="number"
                placeholder="18000000"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Versi CV / Dokumen yang Dikirim
            </label>
            <select
              name="documentId"
              defaultValue=""
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
            >
              <option value="">— Belum ditautkan —</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Catatan</label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Tech stack, catatan posisi, atau nama perekrut..."
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Lamaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

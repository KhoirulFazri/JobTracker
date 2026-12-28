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
  STATUS_DOT_CLASSES,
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
  const [mobileFilter, setMobileFilter] = useState<
    ApplicationStatus | "all" | "active"
  >("all");
  const [desktopView, setDesktopView] = useState<"kanban" | "list">("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] =
    useState<ApplicationStatus | null>(null);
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

  function handleStatusChange(
    applicationId: string,
    toStatus: ApplicationStatus
  ) {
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
          <Search className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perusahaan, posisi, atau lokasi..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-900 dark:focus:border-zinc-300 transition"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden lg:inline-flex rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1">
            <button
              type="button"
              onClick={() => setDesktopView("kanban")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                desktopView === "kanban"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setDesktopView("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                desktopView === "list"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Daftar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 font-medium px-4 py-2.5 text-sm shadow-2xs transition"
          >
            <Plus className="h-4 w-4" />
            Tambah Lamaran
          </button>
        </div>
      </div>

      {/* Filter Chips (Mobile + List View) */}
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
        <div className="p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs flex items-center justify-between gap-2">
          <span>{errorBanner}</span>
          <button type="button" onClick={() => setErrorBanner(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Desktop Kanban Board */}
      {desktopView === "kanban" ? (
        <div className="hidden lg:flex lg:gap-3.5 items-start overflow-x-auto pb-4">
          {APPLICATION_STATUSES.map((status) => {
            const colItems = initialItems.filter((item) => {
              const q = query.trim().toLowerCase();
              if (
                q &&
                !item.companyName.toLowerCase().includes(q) &&
                !item.position.toLowerCase().includes(q) &&
                !(item.location ?? "").toLowerCase().includes(q)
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
                className={`min-w-[235px] flex-1 rounded-2xl border p-2.5 min-h-[440px] transition ${
                  isDropTarget
                    ? "border-zinc-900 dark:border-zinc-200 bg-zinc-100/90 dark:bg-zinc-800/40"
                    : "border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-100/60 dark:bg-zinc-900/40"
                }`}
              >
                <div className="flex items-center justify-between px-2 py-1.5 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${STATUS_DOT_CLASSES[status]}`}
                    />
                    <span className="text-xs font-semibold tracking-tight">
                      {STATUS_LABELS[status]}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 px-2 py-0.5 rounded-full tabular-nums">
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
                      className="rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 shadow-2xs cursor-grab active:cursor-grabbing hover:border-zinc-400 dark:hover:border-zinc-600 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/applications/${item.id}`}
                          className="font-semibold text-sm leading-snug hover:underline line-clamp-2"
                        >
                          {item.position}
                        </Link>
                        {item.jobUrl ? (
                          <a
                            href={item.jobUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 shrink-0 transition"
                            title="Buka link lowongan"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </div>

                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 truncate">
                        {item.companyName}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800">
                          {WORK_MODE_LABELS[item.workMode]}
                        </span>
                        {item.documentLabel ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 truncate max-w-full">
                            <FileText className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">
                              {item.documentLabel}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      {item.nextScheduleAt ? (
                        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 font-medium tabular-nums">
                          <CalendarClock className="h-3 w-3 shrink-0 text-zinc-400" />
                          <span className="truncate">
                            {new Date(item.nextScheduleAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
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
        className={`grid grid-cols-1 md:grid-cols-2 gap-3.5 ${
          desktopView === "kanban" ? "lg:hidden" : ""
        }`}
      >
        {filteredItems.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/30 p-12 text-center">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              Belum ada lamaran pada filter ini.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-950 dark:text-zinc-100 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah lamaran baru
            </button>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/applications/${item.id}`}
                      className="text-base font-semibold tracking-tight hover:underline block truncate"
                    >
                      {item.position}
                    </Link>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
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
                    className={`text-xs font-medium px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${STATUS_BADGE_CLASSES[item.status]}`}
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option
                        key={st}
                        value={st}
                        className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                      >
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {WORK_MODE_LABELS[item.workMode]}
                  </span>
                  {item.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </span>
                  ) : null}
                  {item.documentLabel ? (
                    <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 font-medium">
                      <FileText className="h-3.5 w-3.5" />
                      {item.documentLabel}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                {item.nextScheduleAt ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5 text-zinc-400" />
                    {item.nextScheduleTitle} ·{" "}
                    {new Date(item.nextScheduleAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                ) : (
                  <span className="text-zinc-400 tabular-nums">
                    Diperbarui{" "}
                    {new Date(item.lastActivityAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                )}

                <Link
                  href={`/applications/${item.id}`}
                  className="font-medium text-zinc-900 dark:text-zinc-100 hover:underline"
                >
                  Detail &rarr;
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
      className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition tabular-nums ${
        active
          ? "bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100"
          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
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

  const inputClass =
    "w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-900 dark:focus:border-zinc-300 transition";

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold tracking-tight">
            Tambah Lamaran Baru
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div className="mb-4 p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs">
            {error}
          </div>
        ) : null}

        <form action={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Perusahaan *
              </label>
              <input
                name="companyName"
                required
                placeholder="Tokopedia / Traveloka"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Posisi *
              </label>
              <input
                name="position"
                required
                placeholder="Software Engineer"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Status Awal
              </label>
              <select
                name="status"
                defaultValue="applied"
                className={inputClass}
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Sistem Kerja
              </label>
              <select
                name="workMode"
                defaultValue="hybrid"
                className={inputClass}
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
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Lokasi / Kota
              </label>
              <input
                name="location"
                placeholder="Jakarta / Remote"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Sumber Lowongan
              </label>
              <input
                name="source"
                placeholder="LinkedIn, Glints, Referral..."
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              URL Lowongan
            </label>
            <input
              name="jobUrl"
              type="url"
              placeholder="https://linkedin.com/jobs/view/..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Gaji Min (IDR)
              </label>
              <input
                name="salaryMin"
                type="number"
                placeholder="12000000"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Gaji Max (IDR)
              </label>
              <input
                name="salaryMax"
                type="number"
                placeholder="18000000"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Versi CV / Dokumen yang Dikirim
            </label>
            <select name="documentId" defaultValue="" className={inputClass}>
              <option value="">Belum ditautkan</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Catatan
            </label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Tech stack, catatan posisi, atau nama perekrut..."
              className={inputClass}
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 disabled:opacity-60 text-xs font-medium transition"
            >
              {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Simpan Lamaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

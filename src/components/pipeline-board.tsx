"use client";

import { useEffect, useRef, useState, useTransition } from "react";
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
  ChevronDown,
  Check,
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
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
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
          <Search className="h-4 w-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perusahaan, posisi, atau lokasi..."
            className="glass-input pl-10 pr-4"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden lg:inline-flex rounded-xl glass-panel p-1">
            <button
              type="button"
              onClick={() => setDesktopView("kanban")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                desktopView === "kanban"
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white"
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
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Daftar
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black font-medium px-4 py-2.5 text-sm transition"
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
        <div className="p-3.5 rounded-xl border border-black/30 dark:border-white/30 bg-black/[0.06] dark:bg-white/[0.08] text-xs flex items-center justify-between gap-2">
          <span className="font-medium">{errorBanner}</span>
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
                className={`min-w-[235px] flex-1 rounded-2xl p-2.5 min-h-[440px] transition ${
                  isDropTarget
                    ? "glass-panel ring-1 ring-black/40 dark:ring-white/40"
                    : "glass-subtle"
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
                  <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-300 border border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.05] px-2 py-0.5 rounded-full tabular-nums">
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
                      className="rounded-xl glass-panel p-3.5 cursor-grab active:cursor-grabbing hover:bg-white/90 dark:hover:bg-white/[0.08] transition"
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
                            className="text-neutral-400 hover:text-black dark:hover:text-white shrink-0 transition"
                            title="Buka link lowongan"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                      </div>

                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 truncate">
                        {item.companyName}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                        <span className="px-2 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.08]">
                          {WORK_MODE_LABELS[item.workMode]}
                        </span>
                        {item.documentLabel ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-black/10 dark:border-white/15 truncate max-w-full">
                            <FileText className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">
                              {item.documentLabel}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      {item.nextScheduleAt ? (
                        <div className="mt-3 pt-2.5 border-t border-black/10 dark:border-white/10 flex items-center gap-1.5 text-[11px] text-neutral-700 dark:text-neutral-300 font-medium tabular-nums">
                          <CalendarClock className="h-3 w-3 shrink-0 text-neutral-500" />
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
          <div className="col-span-full rounded-2xl border border-dashed border-black/20 dark:border-white/20 glass-subtle p-12 text-center">
            <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
              Belum ada lamaran pada filter ini.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-black dark:text-white hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah lamaran baru
            </button>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className={`relative rounded-2xl glass-panel p-4 sm:p-5 flex flex-col justify-between gap-3.5 ${
                openDropdownId === item.id ? "z-30" : "z-0"
              }`}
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
                    <p className="text-sm text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {item.companyName}
                    </p>
                  </div>

                  <StatusDropdownPill
                    status={item.status}
                    disabled={isPending}
                    isOpen={openDropdownId === item.id}
                    onOpenChange={(open) =>
                      setOpenDropdownId(open ? item.id : null)
                    }
                    onSelect={(nextStatus) => {
                      setOpenDropdownId(null);
                      if (nextStatus !== item.status) {
                        handleStatusChange(item.id, nextStatus);
                      }
                    }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="px-2 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.08] text-neutral-700 dark:text-neutral-300">
                    {WORK_MODE_LABELS[item.workMode]}
                  </span>
                  {item.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </span>
                  ) : null}
                  {item.documentLabel ? (
                    <span className="inline-flex items-center gap-1 text-neutral-800 dark:text-neutral-200 font-medium">
                      <FileText className="h-3.5 w-3.5" />
                      {item.documentLabel}
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-xs">
                {item.nextScheduleAt ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-neutral-800 dark:text-neutral-200 tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5 text-neutral-500" />
                    {item.nextScheduleTitle} ·{" "}
                    {new Date(item.nextScheduleAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                ) : (
                  <span className="text-neutral-500 tabular-nums">
                    Diperbarui{" "}
                    {new Date(item.lastActivityAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                )}

                <Link
                  href={`/applications/${item.id}`}
                  className="font-medium text-black dark:text-white hover:underline"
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

function StatusDropdownPill({
  status,
  disabled,
  isOpen,
  onOpenChange,
  onSelect,
}: {
  status: ApplicationStatus;
  disabled: boolean;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (nextStatus: ApplicationStatus) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Ubah status lamaran (${STATUS_LABELS[status]})`}
        onClick={() => onOpenChange(!isOpen)}
        className={`inline-flex items-center gap-1.5 pl-2.5 pr-2 py-1 rounded-full border text-xs font-medium whitespace-nowrap transition cursor-pointer disabled:opacity-50 ${STATUS_BADGE_CLASSES[status]}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${STATUS_DOT_CLASSES[status]}`}
        />
        <span>{STATUS_LABELS[status]}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 opacity-70 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          className="absolute right-0 mt-1.5 w-40 rounded-xl glass-modal p-1 z-40"
        >
          {APPLICATION_STATUSES.map((st) => {
            const active = st === status;
            return (
              <button
                key={st}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => onSelect(st)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition ${
                  active
                    ? "bg-black/[0.07] dark:bg-white/[0.12] font-semibold text-black dark:text-white"
                    : "text-neutral-700 dark:text-neutral-300 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${STATUS_DOT_CLASSES[st]}`}
                  />
                  <span className="truncate">{STATUS_LABELS[st]}</span>
                </span>
                {active ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-black dark:text-white" />
                ) : null}
              </button>
            );
          })}
        </div>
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
          ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
          : "glass-subtle text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white"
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

  const inputClass = "glass-input";
  const optionClass =
    "bg-white text-black dark:bg-neutral-950 dark:text-white";

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl glass-modal overflow-hidden">
        {/* Sticky Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-black/10 dark:border-white/10 shrink-0">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Tambah Lamaran Baru
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Simpan posisi yang dilamar ke pipeline kamu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-neutral-500 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-application-form"
          action={handleSubmit}
          className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4"
        >
          {error ? (
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Perusahaan <span className="text-neutral-400">*</span>
              </label>
              <input
                name="companyName"
                required
                placeholder="Tokopedia / Traveloka"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Posisi <span className="text-neutral-400">*</span>
              </label>
              <input
                name="position"
                required
                placeholder="Software Engineer"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Status Awal
              </label>
              <select
                name="status"
                defaultValue="applied"
                className={inputClass}
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st} className={optionClass}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Sistem Kerja
              </label>
              <select
                name="workMode"
                defaultValue="hybrid"
                className={inputClass}
              >
                {WORK_MODES.map((wm) => (
                  <option key={wm} value={wm} className={optionClass}>
                    {WORK_MODE_LABELS[wm]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Lokasi / Kota
              </label>
              <input
                name="location"
                placeholder="Jakarta / Remote"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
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
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              URL Lowongan
            </label>
            <input
              name="jobUrl"
              type="url"
              placeholder="https://linkedin.com/jobs/view/..."
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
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
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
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
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Versi CV / Dokumen yang Dikirim
            </label>
            <select name="documentId" defaultValue="" className={inputClass}>
              <option value="" className={optionClass}>
                Belum ditautkan
              </option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id} className={optionClass}>
                  {doc.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Catatan
            </label>
            <textarea
              name="notes"
              rows={3}
              placeholder="Tech stack, catatan posisi, atau nama perekrut..."
              className={inputClass}
            />
          </div>
        </form>

        {/* Sticky Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl border border-black/15 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-xs font-medium hover:bg-black/[0.05] dark:hover:bg-white/[0.1] transition"
          >
            Batal
          </button>
          <button
            type="submit"
            form="add-application-form"
            disabled={isPending}
            className="h-9 inline-flex items-center gap-2 px-5 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 text-xs font-medium transition"
          >
            {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Simpan Lamaran
          </button>
        </div>
      </div>
    </div>
  );
}

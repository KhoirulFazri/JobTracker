"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Mail,
  Plus,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import {
  SCHEDULE_STAGES,
  SCHEDULE_STAGE_LABELS,
  type ScheduleStage,
} from "@/lib/domain";
import {
  createScheduleAction,
  toggleScheduleCompletedAction,
  deleteScheduleAction,
} from "@/app/actions/schedules";

export interface ScheduleAgendaItem {
  id: string;
  applicationId: string;
  companyName: string;
  position: string;
  stage: ScheduleStage;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  locationOrLink: string | null;
  notes: string | null;
  completed: boolean;
  reminderSentAt: string | null;
}

export function SchedulesManager({
  schedules,
  applicationOptions,
  emailRemindersEnabled,
  reminderHoursBefore,
  nowIso,
}: {
  schedules: ScheduleAgendaItem[];
  applicationOptions: { id: string; label: string }[];
  emailRemindersEnabled: boolean;
  reminderHoursBefore: number;
  nowIso: string;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const nowMs = new Date(nowIso).getTime();

  const upcoming = schedules.filter(
    (s) => !s.completed && new Date(s.scheduledAt).getTime() >= nowMs
  );
  const overdue = schedules.filter(
    (s) => !s.completed && new Date(s.scheduledAt).getTime() < nowMs
  );
  const completed = schedules.filter((s) => s.completed);

  const inputClass =
    "w-full rounded-xl glass-subtle px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 transition";
  const optionClass =
    "bg-white text-black dark:bg-neutral-950 dark:text-white";

  function handleCreate(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await createScheduleAction(formData);
      if (!res.ok) {
        setError(res.error ?? "Gagal menyimpan jadwal.");
        return;
      }
      setIsModalOpen(false);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl glass-panel p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          <div className="h-9 w-9 rounded-xl glass-subtle text-black dark:text-white flex items-center justify-center shrink-0">
            <Mail className="h-4 w-4" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-sm">
              Pengingat Email:{" "}
              <span className="text-neutral-700 dark:text-neutral-300">
                {emailRemindersEnabled
                  ? `Aktif (${reminderHoursBefore} jam sebelum jadwal)`
                  : "Nonaktif"}
              </span>
            </p>
            <p className="text-neutral-500 mt-0.5">
              Ubah preferensi atau kirim tes email di halaman{" "}
              <Link
                href="/settings"
                className="font-medium text-black dark:text-white hover:underline"
              >
                Pengaturan
              </Link>
              .
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={applicationOptions.length === 0}
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-50 font-medium px-4 py-2.5 text-sm transition"
        >
          <Plus className="h-4 w-4" />
          Tambah Jadwal
        </button>
      </div>

      {overdue.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-black dark:text-white flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Perlu Konfirmasi / Lewat Waktu ({overdue.length})
          </h2>
          <div className="space-y-2.5">
            {overdue.map((item) => (
              <ScheduleCard
                key={item.id}
                item={item}
                isOverdue
                isPending={isPending}
                onToggle={() =>
                  startTransition(async () => {
                    await toggleScheduleCompletedAction(
                      item.id,
                      !item.completed
                    );
                  })
                }
                onDelete={() =>
                  startTransition(async () => {
                    await deleteScheduleAction(item.id);
                  })
                }
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
          <CalendarClock className="h-3.5 w-3.5" />
          Jadwal Mendatang ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/20 dark:border-white/20 glass-subtle p-10 text-center text-sm text-neutral-500">
            Belum ada jadwal interview atau tes mendatang.
          </div>
        ) : (
          <div className="space-y-2.5">
            {upcoming.map((item) => (
              <ScheduleCard
                key={item.id}
                item={item}
                isPending={isPending}
                onToggle={() =>
                  startTransition(async () => {
                    await toggleScheduleCompletedAction(
                      item.id,
                      !item.completed
                    );
                  })
                }
                onDelete={() =>
                  startTransition(async () => {
                    await deleteScheduleAction(item.id);
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {completed.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Selesai ({completed.length})
          </h2>
          <div className="space-y-2">
            {completed.map((item) => (
              <ScheduleCard
                key={item.id}
                item={item}
                isPending={isPending}
                onToggle={() =>
                  startTransition(async () => {
                    await toggleScheduleCompletedAction(
                      item.id,
                      !item.completed
                    );
                  })
                }
                onDelete={() =>
                  startTransition(async () => {
                    await deleteScheduleAction(item.id);
                  })
                }
              />
            ))}
          </div>
        </section>
      ) : null}

      {isModalOpen ? (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl glass-modal p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold tracking-tight">
                Tambah Jadwal Interview / Tes
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-500 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error ? (
              <div className="mb-3 p-3 rounded-xl border border-black/30 dark:border-white/30 bg-black/[0.06] dark:bg-white/[0.08] text-xs font-medium">
                {error}
              </div>
            ) : null}

            <form action={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Pilih Lamaran *
                </label>
                <select name="applicationId" required className={inputClass}>
                  {applicationOptions.map((opt) => (
                    <option key={opt.id} value={opt.id} className={optionClass}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Tahap
                  </label>
                  <select
                    name="stage"
                    defaultValue="hr_screening"
                    className={inputClass}
                  >
                    {SCHEDULE_STAGES.map((st) => (
                      <option key={st} value={st} className={optionClass}>
                        {SCHEDULE_STAGE_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Durasi (menit)
                  </label>
                  <input
                    name="durationMinutes"
                    type="number"
                    defaultValue={60}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Judul Jadwal *
                </label>
                <input
                  name="title"
                  required
                  placeholder="HR Call / Live Coding / User Interview"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Waktu Mulai *
                </label>
                <input
                  name="scheduledAt"
                  type="datetime-local"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Link Meeting / Lokasi
                </label>
                <input
                  name="locationOrLink"
                  placeholder="https://zoom.us/j/... atau alamat kantor"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Catatan Persiapan
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  placeholder="Materi yang perlu dipelajari..."
                  className={inputClass}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl glass-subtle text-xs font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black text-xs font-medium"
                >
                  {isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ScheduleCard({
  item,
  isOverdue,
  isPending,
  onToggle,
  onDelete,
}: {
  item: ScheduleAgendaItem;
  isOverdue?: boolean;
  isPending: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      className={`rounded-2xl glass-panel p-4 sm:p-5 flex items-start justify-between gap-3 ${
        isOverdue ? "ring-1 ring-black/35 dark:ring-white/35" : ""
      } ${item.completed ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          disabled={isPending}
          onClick={onToggle}
          className="mt-0.5 text-neutral-400 hover:text-black dark:hover:text-white shrink-0 transition"
        >
          {item.completed ? (
            <CheckCircle2 className="h-5 w-5 text-black dark:text-white" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-neutral-700 dark:text-neutral-300">
              {SCHEDULE_STAGE_LABELS[item.stage]}
            </span>
            <Link
              href={`/applications/${item.applicationId}`}
              className="text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:underline truncate"
            >
              {item.companyName} · {item.position}
            </Link>
            {item.reminderSentAt ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-neutral-700 dark:text-neutral-300">
                <Mail className="h-3 w-3" />
                Pengingat terkirim
              </span>
            ) : null}
          </div>

          <h3
            className={`font-semibold text-sm mt-1.5 ${
              item.completed ? "line-through text-neutral-500" : ""
            }`}
          >
            {item.title}
          </h3>

          <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
            {new Date(item.scheduledAt).toLocaleString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            ({item.durationMinutes} menit)
          </p>

          {item.locationOrLink ? (
            <div className="mt-1.5 text-xs">
              {item.locationOrLink.startsWith("http") ? (
                <a
                  href={item.locationOrLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-black dark:text-white hover:underline"
                >
                  Buka Link Meeting
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-neutral-600 dark:text-neutral-400">
                  Lokasi: {item.locationOrLink}
                </span>
              )}
            </div>
          ) : null}

          {item.notes ? (
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
              {item.notes}
            </p>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        disabled={isPending}
        onClick={onDelete}
        className="text-neutral-400 hover:text-black dark:hover:text-white p-1 shrink-0 transition"
        title="Hapus jadwal"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

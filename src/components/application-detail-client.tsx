"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  UserPlus,
  History,
  ExternalLink,
  Mail,
  Loader2,
} from "lucide-react";
import {
  APPLICATION_STATUSES,
  SCHEDULE_STAGES,
  SCHEDULE_STAGE_LABELS,
  STATUS_BADGE_CLASSES,
  STATUS_LABELS,
  WORK_MODES,
  WORK_MODE_LABELS,
  type ApplicationStatus,
  type ScheduleStage,
  type WorkMode,
} from "@/lib/domain";
import {
  updateApplicationDetailsAction,
  deleteApplicationAction,
  addContactAction,
  deleteContactAction,
} from "@/app/actions/applications";
import {
  createScheduleAction,
  toggleScheduleCompletedAction,
  deleteScheduleAction,
} from "@/app/actions/schedules";

export interface ApplicationDetailViewProps {
  application: {
    id: string;
    companyName: string;
    position: string;
    status: ApplicationStatus;
    workMode: WorkMode;
    location: string | null;
    jobUrl: string | null;
    source: string | null;
    salaryMin: number | null;
    salaryMax: number | null;
    currency: string;
    notes: string | null;
    documentId: string | null;
  };
  documents: { id: string; label: string; blobUrl: string }[];
  schedules: {
    id: string;
    stage: ScheduleStage;
    title: string;
    scheduledAt: string;
    durationMinutes: number;
    locationOrLink: string | null;
    notes: string | null;
    completed: boolean;
    reminderSentAt: string | null;
  }[];
  contacts: {
    id: string;
    name: string;
    role: string | null;
    email: string | null;
    phone: string | null;
    linkedinUrl: string | null;
  }[];
  history: {
    id: string;
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    note: string | null;
    changedAt: string;
  }[];
}

export function ApplicationDetailClient({
  application,
  documents,
  schedules,
  contacts,
  history,
}: ApplicationDetailViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showContactForm, setShowContactForm] = useState(false);

  const inputClass =
    "w-full rounded-xl glass-subtle px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 transition";
  const optionClass =
    "bg-white text-black dark:bg-neutral-950 dark:text-white";

  function handleSaveDetails(formData: FormData) {
    setMessage(null);
    startTransition(async () => {
      const res = await updateApplicationDetailsAction(formData);
      if (!res.ok) {
        setMessage({
          type: "err",
          text: res.error ?? "Gagal memperbarui lamaran.",
        });
        return;
      }
      setMessage({ type: "ok", text: "Perubahan lamaran berhasil disimpan." });
    });
  }

  function handleDeleteApplication() {
    if (!confirm("Hapus lamaran ini beserta seluruh jadwal dan riwayatnya?")) {
      return;
    }
    startTransition(async () => {
      await deleteApplicationAction(application.id);
      router.push("/applications");
    });
  }

  function handleAddSchedule(formData: FormData) {
    startTransition(async () => {
      const res = await createScheduleAction(formData);
      if (!res.ok) {
        setMessage({
          type: "err",
          text: res.error ?? "Gagal menambah jadwal.",
        });
        return;
      }
      setShowScheduleForm(false);
    });
  }

  function handleAddContact(formData: FormData) {
    startTransition(async () => {
      const res = await addContactAction(formData);
      if (res.ok) {
        setShowContactForm(false);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left 2 Columns */}
      <div className="lg:col-span-2 space-y-6">
        {message ? (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium border ${
              message.type === "ok"
                ? "glass-panel border-black/25 dark:border-white/25"
                : "border-black/40 dark:border-white/40 bg-black/[0.06] dark:bg-white/[0.08]"
            }`}
          >
            {message.text}
          </div>
        ) : null}

        {/* Main Details Card */}
        <form
          action={handleSaveDetails}
          className="rounded-2xl glass-panel p-5 sm:p-6 space-y-4"
        >
          <input type="hidden" name="applicationId" value={application.id} />

          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10 dark:border-white/10">
            <h2 className="font-semibold text-base tracking-tight">
              Informasi Lamaran
            </h2>
            <button
              type="button"
              onClick={handleDeleteApplication}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] px-2.5 py-1.5 rounded-lg transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Lamaran
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Perusahaan
              </label>
              <input
                name="companyName"
                required
                defaultValue={application.companyName}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Posisi
              </label>
              <input
                name="position"
                required
                defaultValue={application.position}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Status
              </label>
              <select
                name="status"
                defaultValue={application.status}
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
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Sistem Kerja
              </label>
              <select
                name="workMode"
                defaultValue={application.workMode}
                className={inputClass}
              >
                {WORK_MODES.map((wm) => (
                  <option key={wm} value={wm} className={optionClass}>
                    {WORK_MODE_LABELS[wm]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Lokasi
              </label>
              <input
                name="location"
                defaultValue={application.location ?? ""}
                placeholder="Jakarta / Remote"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                URL Lowongan
              </label>
              <input
                name="jobUrl"
                type="url"
                defaultValue={application.jobUrl ?? ""}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Sumber
              </label>
              <input
                name="source"
                defaultValue={application.source ?? ""}
                placeholder="LinkedIn / JobStreet / Referral"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Gaji Min (IDR)
              </label>
              <input
                name="salaryMin"
                type="number"
                defaultValue={application.salaryMin ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Gaji Max (IDR)
              </label>
              <input
                name="salaryMax"
                type="number"
                defaultValue={application.salaryMax ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Dokumen CV Tertaut
              </label>
              <select
                name="documentId"
                defaultValue={application.documentId ?? ""}
                className={inputClass}
              >
                <option value="" className={optionClass}>
                  Tidak ada dokumen
                </option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id} className={optionClass}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Catatan Persiapan & Riset Perusahaan
            </label>
            <textarea
              name="notes"
              rows={4}
              defaultValue={application.notes ?? ""}
              placeholder="Tulis poin kekuatan kamu, pertanyaan untuk interviewer, atau catatan hasil tes..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
              Catatan Perubahan Status (opsional bila mengubah status)
            </label>
            <input
              name="statusNote"
              placeholder="Contoh: Lolos screening HR, lanjut technical test"
              className={inputClass}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium px-5 py-2.5 text-sm transition"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Perubahan
            </button>
          </div>
        </form>

        {/* Multi-Schedules Section */}
        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-neutral-500" />
                Jadwal Tahapan ({schedules.length})
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                HR, Technical Test, hingga User Interview. Pengingat dikirim via
                email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowScheduleForm((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black px-3.5 py-2 rounded-xl transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Jadwal
            </button>
          </div>

          {showScheduleForm ? (
            <form
              action={handleAddSchedule}
              className="mb-5 p-4 rounded-xl glass-subtle space-y-3"
            >
              <input
                type="hidden"
                name="applicationId"
                value={application.id}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    Judul Jadwal *
                  </label>
                  <input
                    name="title"
                    required
                    placeholder="Interview User bersama VP Engineering"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Tanggal & Waktu *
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
                    placeholder="https://meet.google.com/... atau alamat kantor"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Catatan Jadwal
                </label>
                <input
                  name="notes"
                  placeholder="Siapkan demo live coding & studi kasus sistem"
                  className={inputClass}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleForm(false)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="text-xs font-medium px-4 py-1.5 rounded-lg bg-black text-white dark:bg-white dark:text-black transition"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          ) : null}

          {schedules.length === 0 ? (
            <p className="text-xs text-neutral-500 py-5 text-center border border-dashed border-black/15 dark:border-white/15 rounded-xl">
              Belum ada jadwal pada lamaran ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {schedules.map((sched) => (
                <div
                  key={sched.id}
                  className={`flex items-start justify-between gap-3 p-3.5 rounded-xl glass-subtle ${
                    sched.completed ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        startTransition(async () => {
                          await toggleScheduleCompletedAction(
                            sched.id,
                            !sched.completed
                          );
                        })
                      }
                      className="mt-0.5 text-neutral-500 hover:text-black dark:hover:text-white shrink-0 transition"
                      title={
                        sched.completed
                          ? "Tandai belum selesai"
                          : "Tandai selesai"
                      }
                    >
                      {sched.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-black dark:text-white" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-md border border-black/15 dark:border-white/15 bg-black/[0.03] dark:bg-white/[0.05] text-neutral-700 dark:text-neutral-300">
                          {SCHEDULE_STAGE_LABELS[sched.stage]}
                        </span>
                        {sched.reminderSentAt ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-neutral-700 dark:text-neutral-300">
                            <Mail className="h-3 w-3" />
                            Email pengingat terkirim
                          </span>
                        ) : null}
                      </div>
                      <p
                        className={`text-sm font-semibold mt-1 ${
                          sched.completed ? "line-through text-neutral-500" : ""
                        }`}
                      >
                        {sched.title}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                        {new Date(sched.scheduledAt).toLocaleString("id-ID", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {sched.locationOrLink ? (
                        <p className="text-xs text-neutral-800 dark:text-neutral-200 mt-1 break-all">
                          {sched.locationOrLink.startsWith("http") ? (
                            <a
                              href={sched.locationOrLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium hover:underline"
                            >
                              Buka Link Meeting
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            sched.locationOrLink
                          )}
                        </p>
                      ) : null}
                      {sched.notes ? (
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                          {sched.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await deleteScheduleAction(sched.id);
                      })
                    }
                    className="text-neutral-400 hover:text-black dark:hover:text-white p-1 transition"
                    title="Hapus jadwal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contacts Section */}
        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base tracking-tight flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-neutral-500" />
              Kontak HR / Recruiter ({contacts.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowContactForm((v) => !v)}
              className="text-xs font-medium text-black dark:text-white hover:underline"
            >
              + Tambah Kontak
            </button>
          </div>

          {showContactForm ? (
            <form
              action={handleAddContact}
              className="mb-4 p-4 rounded-xl glass-subtle space-y-3"
            >
              <input
                type="hidden"
                name="applicationId"
                value={application.id}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  name="name"
                  required
                  placeholder="Nama Recruiter *"
                  className={inputClass}
                />
                <input
                  name="role"
                  placeholder="Tech Recruiter / Engineering Manager"
                  className={inputClass}
                />
                <input
                  name="email"
                  type="email"
                  placeholder="hr@perusahaan.com"
                  className={inputClass}
                />
                <input
                  name="linkedinUrl"
                  placeholder="https://linkedin.com/in/..."
                  className={inputClass}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowContactForm(false)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg glass-subtle"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="text-xs font-medium px-4 py-1.5 rounded-lg bg-black text-white dark:bg-white dark:text-black"
                >
                  Simpan Kontak
                </button>
              </div>
            </form>
          ) : null}

          {contacts.length === 0 ? (
            <p className="text-xs text-neutral-500 text-center py-4 border border-dashed border-black/15 dark:border-white/15 rounded-xl">
              Belum ada kontak tersimpan.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl glass-subtle flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 text-xs">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    {c.role ? (
                      <p className="text-neutral-500 truncate">{c.role}</p>
                    ) : null}
                    {c.email ? (
                      <p className="text-neutral-800 dark:text-neutral-200 truncate mt-1">
                        {c.email}
                      </p>
                    ) : null}
                    {c.linkedinUrl ? (
                      <a
                        href={c.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-black dark:text-white hover:underline inline-block mt-0.5"
                      >
                        Profil LinkedIn &rarr;
                      </a>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await deleteContactAction(c.id, application.id);
                      })
                    }
                    className="text-neutral-400 hover:text-black dark:hover:text-white transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Complete Status History Timeline */}
      <div className="space-y-6">
        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <h2 className="font-semibold text-base tracking-tight flex items-center gap-2 mb-1">
            <History className="h-4 w-4 text-neutral-500" />
            Riwayat Status Sejak Awal
          </h2>
          <p className="text-xs text-neutral-500 mb-5">
            Digunakan untuk menghitung rasio interview secara akurat walau
            status akhir berubah.
          </p>

          <ol className="relative border-l border-black/15 dark:border-white/15 ml-2.5 space-y-5">
            {history.map((h) => (
              <li key={h.id} className="ml-4">
                <div className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-black dark:bg-white ring-4 ring-white/80 dark:ring-black/80" />
                <div className="flex flex-wrap items-center gap-1.5">
                  {h.fromStatus ? (
                    <>
                      <span
                        className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.fromStatus]}`}
                      >
                        {STATUS_LABELS[h.fromStatus]}
                      </span>
                      <span className="text-xs text-neutral-400">&rarr;</span>
                    </>
                  ) : null}
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.toStatus]}`}
                  >
                    {STATUS_LABELS[h.toStatus]}
                  </span>
                </div>
                {h.note ? (
                  <p className="text-xs text-neutral-700 dark:text-neutral-300 mt-1">
                    {h.note}
                  </p>
                ) : null}
                <time className="block text-[11px] text-neutral-500 mt-0.5 tabular-nums">
                  {new Date(h.changedAt).toLocaleString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

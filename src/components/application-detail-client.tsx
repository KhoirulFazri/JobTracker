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
      {/* Left 2 Columns: Edit Form + Schedules + Contacts */}
      <div className="lg:col-span-2 space-y-6">
        {message ? (
          <div
            className={`p-3.5 rounded-xl text-sm border ${
              message.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-300"
            }`}
          >
            {message.text}
          </div>
        ) : null}

        {/* Main Details Card */}
        <form
          action={handleSaveDetails}
          className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-4"
        >
          <input type="hidden" name="applicationId" value={application.id} />

          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
            <h2 className="font-bold text-base">Informasi Lamaran</h2>
            <button
              type="button"
              onClick={handleDeleteApplication}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1.5 rounded-lg transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Lamaran
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Perusahaan
              </label>
              <input
                name="companyName"
                required
                defaultValue={application.companyName}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Posisi</label>
              <input
                name="position"
                required
                defaultValue={application.position}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select
                name="status"
                defaultValue={application.status}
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
                defaultValue={application.workMode}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
              >
                {WORK_MODES.map((wm) => (
                  <option key={wm} value={wm}>
                    {WORK_MODE_LABELS[wm]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Lokasi</label>
              <input
                name="location"
                defaultValue={application.location ?? ""}
                placeholder="Jakarta / Remote"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                URL Lowongan
              </label>
              <input
                name="jobUrl"
                type="url"
                defaultValue={application.jobUrl ?? ""}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sumber</label>
              <input
                name="source"
                defaultValue={application.source ?? ""}
                placeholder="LinkedIn / JobStreet / Referral"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Gaji Min
              </label>
              <input
                name="salaryMin"
                type="number"
                defaultValue={application.salaryMin ?? ""}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Gaji Max
              </label>
              <input
                name="salaryMax"
                type="number"
                defaultValue={application.salaryMax ?? ""}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Dokumen CV Tertaut
              </label>
              <select
                name="documentId"
                defaultValue={application.documentId ?? ""}
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
              >
                <option value="">— Tidak ada —</option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Catatan Persiapan & Riset Perusahaan
            </label>
            <textarea
              name="notes"
              rows={4}
              defaultValue={application.notes ?? ""}
              placeholder="Tulis poin kekuatan kamu, pertanyaan untuk interviewer, atau feedback tes..."
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Catatan Perubahan Status (opsional bila mengubah status)
            </label>
            <input
              name="statusNote"
              placeholder="Contoh: Lolos screening HR, lanjut technical test"
              className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 text-sm transition"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Perubahan
            </button>
          </div>
        </form>

        {/* Multi-Schedules Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-bold text-base flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-indigo-600" />
                Jadwal Tahapan ({schedules.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                HR, Technical Test, hingga User Interview. Pengingat dikirim via
                email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowScheduleForm((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-xl transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Jadwal
            </button>
          </div>

          {showScheduleForm ? (
            <form
              action={handleAddSchedule}
              className="mb-5 p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-3"
            >
              <input
                type="hidden"
                name="applicationId"
                value={application.id}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Tahap
                  </label>
                  <select
                    name="stage"
                    defaultValue="hr_screening"
                    className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
                  >
                    {SCHEDULE_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {SCHEDULE_STAGE_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Judul Jadwal *
                  </label>
                  <input
                    name="title"
                    required
                    placeholder="Interview User bersama VP Engineering"
                    className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Tanggal & Waktu *
                  </label>
                  <input
                    name="scheduledAt"
                    type="datetime-local"
                    required
                    className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Link Meeting / Lokasi
                  </label>
                  <input
                    name="locationOrLink"
                    placeholder="https://meet.google.com/... atau Gedung Cyber"
                    className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Catatan Jadwal
                </label>
                <input
                  name="notes"
                  placeholder="Siapkan demo live coding & studi kasus sistem"
                  className="w-full rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleForm(false)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="text-xs font-semibold px-4 py-1.5 rounded-lg bg-indigo-600 text-white"
                >
                  Simpan Jadwal
                </button>
              </div>
            </form>
          ) : null}

          {schedules.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Belum ada jadwal pada lamaran ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {schedules.map((sched) => (
                <div
                  key={sched.id}
                  className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border ${
                    sched.completed
                      ? "bg-slate-50/70 dark:bg-zinc-950/40 border-slate-200 dark:border-zinc-800 opacity-75"
                      : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800"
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
                      className="mt-0.5 text-indigo-600 shrink-0"
                      title={
                        sched.completed
                          ? "Tandai belum selesai"
                          : "Tandai selesai"
                      }
                    >
                      {sched.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {SCHEDULE_STAGE_LABELS[sched.stage]}
                        </span>
                        {sched.reminderSentAt ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                            <Mail className="h-3 w-3" />
                            Email pengingat terkirim
                          </span>
                        ) : null}
                      </div>
                      <p
                        className={`text-sm font-semibold mt-1 ${
                          sched.completed ? "line-through text-slate-500" : ""
                        }`}
                      >
                        {sched.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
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
                        <p className="text-xs text-blue-600 mt-1 break-all">
                          {sched.locationOrLink.startsWith("http") ? (
                            <a
                              href={sched.locationOrLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 hover:underline"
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
                        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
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
                    className="text-slate-400 hover:text-rose-600 p-1"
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
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-blue-600" />
              Kontak HR / Recruiter ({contacts.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowContactForm((v) => !v)}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              + Tambah Kontak
            </button>
          </div>

          {showContactForm ? (
            <form
              action={handleAddContact}
              className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-3"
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
                  className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
                <input
                  name="role"
                  placeholder="Tech Recruiter / Engineering Manager"
                  className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
                <input
                  name="email"
                  type="email"
                  placeholder="hr@perusahaan.com"
                  className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
                <input
                  name="linkedinUrl"
                  placeholder="https://linkedin.com/in/..."
                  className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowContactForm(false)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="text-xs font-semibold px-4 py-1.5 rounded-lg bg-blue-600 text-white"
                >
                  Simpan Kontak
                </button>
              </div>
            </form>
          ) : null}

          {contacts.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-2">
              Belum ada kontak tersimpan.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 text-xs">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    {c.role ? (
                      <p className="text-slate-500 truncate">{c.role}</p>
                    ) : null}
                    {c.email ? (
                      <p className="text-blue-600 truncate mt-1">{c.email}</p>
                    ) : null}
                    {c.linkedinUrl ? (
                      <a
                        href={c.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline inline-block mt-0.5"
                      >
                        Profil LinkedIn →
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
                    className="text-slate-400 hover:text-rose-600"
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
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <h2 className="font-bold text-base flex items-center gap-2 mb-1">
            <History className="h-4 w-4 text-blue-600" />
            Riwayat Status Sejak Awal
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Digunakan untuk menghitung rasio interview secara akurat walau
            status akhir berubah.
          </p>

          <ol className="relative border-l-2 border-slate-200 dark:border-zinc-800 ml-2.5 space-y-5">
            {history.map((h) => (
              <li key={h.id} className="ml-4">
                <div className="absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-zinc-900" />
                <div className="flex flex-wrap items-center gap-1.5">
                  {h.fromStatus ? (
                    <>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.fromStatus]}`}
                      >
                        {STATUS_LABELS[h.fromStatus]}
                      </span>
                      <span className="text-xs text-slate-400">→</span>
                    </>
                  ) : null}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE_CLASSES[h.toStatus]}`}
                  >
                    {STATUS_LABELS[h.toStatus]}
                  </span>
                </div>
                {h.note ? (
                  <p className="text-xs text-slate-700 dark:text-zinc-300 mt-1">
                    {h.note}
                  </p>
                ) : null}
                <time className="block text-[11px] text-slate-400 mt-0.5">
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

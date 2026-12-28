"use client";

import { useState, useTransition } from "react";
import { BellRing, Check, Send, Loader2, Ghost } from "lucide-react";
import {
  updatePreferencesAction,
  sendTestEmailAction,
  runReminderCheckNowAction,
} from "@/app/actions/settings";

export function SettingsClient({
  userProfile,
  usage,
  resendConfigured,
}: {
  userProfile: {
    name: string;
    email: string;
    emailRemindersEnabled: boolean;
    reminderHoursBefore: number;
    ghostedThresholdDays: number;
  };
  usage: {
    activeApplications: number;
    totalApplications: number;
    documentsCount: number;
  };
  resendConfigured: boolean;
}) {
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const inputClass =
    "w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-900 dark:focus:border-zinc-300 transition";

  function handleSavePreferences(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updatePreferencesAction(formData);
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: res.error ?? "Gagal menyimpan pengaturan.",
        });
        return;
      }
      setFeedback({
        type: "ok",
        text: "Preferensi akun dan pengingat berhasil diperbarui.",
      });
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {feedback ? (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium border ${
              feedback.type === "ok"
                ? "bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300"
                : "bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <form
          action={handleSavePreferences}
          className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 space-y-5 shadow-2xs"
        >
          <div>
            <h2 className="font-semibold text-base tracking-tight">
              Profil & Preferensi Otomasi
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Atur jadwal pengingat email interview dan batas hari deteksi
              status Ghosted.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Nama Lengkap
              </label>
              <input
                name="name"
                defaultValue={userProfile.name}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Email Terdaftar
              </label>
              <input
                value={userProfile.email}
                disabled
                className="w-full rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-100/80 dark:bg-zinc-900 px-3 py-2 text-sm text-zinc-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <BellRing className="h-4 w-4 text-zinc-500 mt-0.5 shrink-0" />
                <div>
                  <label
                    htmlFor="emailRemindersEnabled"
                    className="text-sm font-medium cursor-pointer"
                  >
                    Aktifkan Pengingat Jadwal via Email
                  </label>
                  <p className="text-xs text-zinc-500">
                    Kirim email otomatis sebelum HR Screening, Technical Test,
                    atau User Interview dimulai.
                  </p>
                </div>
              </div>
              <input
                id="emailRemindersEnabled"
                name="emailRemindersEnabled"
                type="checkbox"
                defaultChecked={userProfile.emailRemindersEnabled}
                className="h-4 w-4 mt-1 accent-zinc-950 dark:accent-zinc-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Waktu Pengiriman Pengingat
                </label>
                <select
                  name="reminderHoursBefore"
                  defaultValue={String(userProfile.reminderHoursBefore)}
                  className={inputClass}
                >
                  <option value="3">3 jam sebelum jadwal</option>
                  <option value="6">6 jam sebelum jadwal</option>
                  <option value="12">12 jam sebelum jadwal</option>
                  <option value="24">24 jam sebelum jadwal</option>
                  <option value="48">48 jam sebelum jadwal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1 flex items-center gap-1.5">
                  <Ghost className="h-3.5 w-3.5 text-zinc-500" />
                  Saran Ghosted Tanpa Kabar (hari)
                </label>
                <input
                  name="ghostedThresholdDays"
                  type="number"
                  min={7}
                  max={180}
                  defaultValue={userProfile.ghostedThresholdDays}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-950 disabled:opacity-60 font-medium px-5 py-2.5 text-sm transition"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* Email Reminder Test Card */}
        <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 shadow-2xs">
          <h3 className="font-semibold text-base tracking-tight">
            Uji Pengiriman Email (Resend)
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            {resendConfigured
              ? `RESEND_API_KEY terdeteksi. Kamu dapat mengirim email percobaan ke ${userProfile.email}.`
              : "RESEND_API_KEY belum diisi di environment. Tambahkan API key Resend agar pengingat email keluar berjalan otomatis."}
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setFeedback(null);
                startTransition(async () => {
                  const res = await sendTestEmailAction();
                  setFeedback(
                    res.ok
                      ? {
                          type: "ok",
                          text: `Email tes berhasil dikirim ke ${userProfile.email}.`,
                        }
                      : {
                          type: "err",
                          text: res.error ?? "Gagal mengirim email tes.",
                        }
                  );
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 px-4 py-2 text-xs font-medium transition"
            >
              <Send className="h-3.5 w-3.5" />
              Kirim Tes Email
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setFeedback(null);
                startTransition(async () => {
                  const res = await runReminderCheckNowAction();
                  setFeedback(
                    res.ok
                      ? {
                          type: "ok",
                          text: `Pemeriksaan jadwal selesai. ${res.sent} email pengingat dikirim.`,
                        }
                      : {
                          type: "err",
                          text: res.error ?? "Gagal memeriksa pengingat.",
                        }
                  );
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 px-4 py-2 text-xs font-medium transition"
            >
              Periksa & Kirim Pengingat Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Workspace Summary Card */}
      <div className="rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 p-5 sm:p-6 h-fit space-y-4 shadow-2xs">
        <div>
          <span className="text-xs text-zinc-500 font-medium">
            Status Workspace
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <h2 className="text-lg font-semibold tracking-tight">
              Akses Penuh Gratis
            </h2>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5 text-xs tabular-nums">
          <div className="flex justify-between">
            <span className="text-zinc-500">Lamaran Aktif</span>
            <span className="font-semibold">{usage.activeApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Total Semua Lamaran</span>
            <span className="font-semibold">{usage.totalApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Dokumen Tersimpan</span>
            <span className="font-semibold">{usage.documentsCount}</span>
          </div>
          <p className="text-[11px] text-zinc-500 pt-2 border-t border-zinc-200/80 dark:border-zinc-800 leading-relaxed">
            Lamaran aktif mencakup seluruh tahapan selain{" "}
            <strong>Wishlist</strong>, <strong>Rejected</strong>, dan{" "}
            <strong>Ghosted</strong>.
          </p>
        </div>

        <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100 shrink-0" />
            Tanpa batasan jumlah lamaran dan dokumen
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100 shrink-0" />
            Analitik rasio interview berbasis riwayat penuh
          </li>
        </ul>
      </div>
    </div>
  );
}

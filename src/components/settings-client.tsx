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
    "w-full rounded-xl glass-subtle px-3 py-2 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 transition";
  const optionClass =
    "bg-white text-black dark:bg-neutral-950 dark:text-white";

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
                ? "glass-panel border-black/25 dark:border-white/25"
                : "border-black/40 dark:border-white/40 bg-black/[0.06] dark:bg-white/[0.08]"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <form
          action={handleSavePreferences}
          className="rounded-2xl glass-panel p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="font-semibold text-base tracking-tight">
              Profil & Preferensi Otomasi
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Atur jadwal pengingat email interview dan batas hari deteksi
              status Ghosted.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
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
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                Email Terdaftar
              </label>
              <input
                value={userProfile.email}
                disabled
                className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-white/[0.04] px-3 py-2 text-sm text-neutral-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <BellRing className="h-4 w-4 text-neutral-500 mt-0.5 shrink-0" />
                <div>
                  <label
                    htmlFor="emailRemindersEnabled"
                    className="text-sm font-medium cursor-pointer"
                  >
                    Aktifkan Pengingat Jadwal via Email
                  </label>
                  <p className="text-xs text-neutral-500">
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
                className="h-4 w-4 mt-1 accent-black dark:accent-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Waktu Pengiriman Pengingat
                </label>
                <select
                  name="reminderHoursBefore"
                  defaultValue={String(userProfile.reminderHoursBefore)}
                  className={inputClass}
                >
                  <option value="3" className={optionClass}>
                    3 jam sebelum jadwal
                  </option>
                  <option value="6" className={optionClass}>
                    6 jam sebelum jadwal
                  </option>
                  <option value="12" className={optionClass}>
                    12 jam sebelum jadwal
                  </option>
                  <option value="24" className={optionClass}>
                    24 jam sebelum jadwal
                  </option>
                  <option value="48" className={optionClass}>
                    48 jam sebelum jadwal
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                  <Ghost className="h-3.5 w-3.5 text-neutral-500" />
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
              className="inline-flex items-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium px-5 py-2.5 text-sm transition"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* Email Reminder Test Card */}
        <div className="rounded-2xl glass-panel p-5 sm:p-6">
          <h3 className="font-semibold text-base tracking-tight">
            Uji Pengiriman Email (Resend)
          </h3>
          <p className="text-xs text-neutral-500 mt-1">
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
              className="inline-flex items-center gap-2 rounded-xl glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] px-4 py-2 text-xs font-medium transition"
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
              className="inline-flex items-center gap-2 rounded-xl bg-black/[0.06] hover:bg-black/[0.11] dark:bg-white/[0.09] dark:hover:bg-white/[0.15] px-4 py-2 text-xs font-medium transition"
            >
              Periksa & Kirim Pengingat Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Workspace Summary Card */}
      <div className="rounded-2xl glass-panel p-5 sm:p-6 h-fit space-y-4">
        <div>
          <span className="text-xs text-neutral-500 font-medium">
            Status Workspace
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="h-2 w-2 rounded-full bg-black dark:bg-white" />
            <h2 className="text-lg font-semibold tracking-tight">
              Akses Penuh Gratis
            </h2>
          </div>
        </div>

        <div className="p-3.5 rounded-xl glass-subtle space-y-2.5 text-xs tabular-nums">
          <div className="flex justify-between">
            <span className="text-neutral-500">Lamaran Aktif</span>
            <span className="font-semibold">{usage.activeApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Total Semua Lamaran</span>
            <span className="font-semibold">{usage.totalApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Dokumen Tersimpan</span>
            <span className="font-semibold">{usage.documentsCount}</span>
          </div>
          <p className="text-[11px] text-neutral-500 pt-2 border-t border-black/10 dark:border-white/10 leading-relaxed">
            Lamaran aktif mencakup seluruh tahapan selain{" "}
            <strong>Wishlist</strong>, <strong>Rejected</strong>, dan{" "}
            <strong>Ghosted</strong>.
          </p>
        </div>

        <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-black dark:text-white shrink-0" />
            Tanpa batasan jumlah lamaran dan dokumen
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-black dark:text-white shrink-0" />
            Analitik rasio interview berbasis riwayat penuh
          </li>
        </ul>
      </div>
    </div>
  );
}

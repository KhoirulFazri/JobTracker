"use client";

import { useState, useTransition } from "react";
import {
  BellRing,
  CheckCircle2,
  Send,
  Loader2,
  Ghost,
} from "lucide-react";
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
        text: "Preferensi akun & pengingat berhasil diperbarui.",
      });
    });
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {feedback ? (
          <div
            className={`p-3.5 rounded-xl text-sm border ${
              feedback.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/60 dark:border-rose-800 dark:text-rose-300"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        <form
          action={handleSavePreferences}
          className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="font-bold text-base">Profil & Preferensi Otomasi</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Atur pengingat email interview dan ambang deteksi status Ghosted.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Nama Lengkap
              </label>
              <input
                name="name"
                defaultValue={userProfile.name}
                required
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Email Pengingat
              </label>
              <input
                value={userProfile.email}
                disabled
                className="w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-500"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <BellRing className="h-4 w-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <label
                    htmlFor="emailRemindersEnabled"
                    className="text-sm font-semibold cursor-pointer"
                  >
                    Aktifkan Pengingat Jadwal via Email
                  </label>
                  <p className="text-xs text-slate-500">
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
                className="h-4 w-4 mt-1 accent-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Kirim Email Berapa Jam Sebelumnya?
                </label>
                <select
                  name="reminderHoursBefore"
                  defaultValue={String(userProfile.reminderHoursBefore)}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
                >
                  <option value="3">3 jam sebelum jadwal</option>
                  <option value="6">6 jam sebelum jadwal</option>
                  <option value="12">12 jam sebelum jadwal</option>
                  <option value="24">24 jam (H-1) sebelum jadwal</option>
                  <option value="48">48 jam (H-2) sebelum jadwal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1 flex items-center gap-1">
                  <Ghost className="h-3.5 w-3.5" />
                  Saran Ghosted Setelah Tanpa Kabar (hari)
                </label>
                <input
                  name="ghostedThresholdDays"
                  type="number"
                  min={7}
                  max={180}
                  defaultValue={userProfile.ghostedThresholdDays}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 text-sm transition"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* Email Reminder Test Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <h3 className="font-bold text-base">Uji Pengiriman Email (Resend)</h3>
          <p className="text-xs text-slate-500 mt-1">
            {resendConfigured
              ? `RESEND_API_KEY terdeteksi. Kamu dapat mengirim email percobaan ke ${userProfile.email}.`
              : "RESEND_API_KEY belum diisi di .env.local. Isi API key Resend agar pengingat otomatis berjalan."}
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
                          text: `Email tes berhasil dikirim ke ${userProfile.email}!`,
                        }
                      : {
                          type: "err",
                          text: res.error ?? "Gagal mengirim email tes.",
                        }
                  );
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 px-4 py-2 text-xs font-semibold transition"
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
                          text: `Pengecekan jadwal selesai. ${res.sent} email pengingat dikirim.`,
                        }
                      : {
                          type: "err",
                          text: res.error ?? "Gagal memeriksa pengingat.",
                        }
                  );
                });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 px-4 py-2 text-xs font-semibold transition"
            >
              Cek & Kirim Pengingat Jadwal Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Free Full Access Summary Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 h-fit space-y-4">
        <div>
          <span className="text-xs text-slate-500 font-medium">Status Akun</span>
          <h2 className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            Akses Penuh Gratis
          </h2>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 space-y-2.5 text-xs">
          <div className="flex justify-between font-medium">
            <span>Lamaran Aktif</span>
            <span>{usage.activeApplications} (Tanpa batas)</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Total Semua Lamaran</span>
            <span>{usage.totalApplications}</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Dokumen CV Vault</span>
            <span>{usage.documentsCount} (Tanpa batas)</span>
          </div>
          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200 dark:border-zinc-800">
            Lamaran aktif mencakup semua status selain <strong>Wishlist</strong>,{" "}
            <strong>Rejected</strong>, dan <strong>Ghosted</strong>.
          </p>
        </div>

        <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-300">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            Semua fitur terbuka gratis tanpa batasan kuota
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            Analitik rasio interview akurat berbasis riwayat
          </li>
        </ul>
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import {
  BellRing,
  Send,
  Loader2,
  Ghost,
  Link2,
  KeyRound,
  MailCheck,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  updatePreferencesAction,
  sendTestEmailAction,
  runReminderCheckNowAction,
} from "@/app/actions/settings";

export function SettingsClient({
  userProfile,
  security,
  usage,
  resendConfigured,
}: {
  userProfile: {
    name: string;
    email: string;
    emailVerified: boolean;
    emailRemindersEnabled: boolean;
    reminderHoursBefore: number;
    ghostedThresholdDays: number;
  };
  security: {
    hasCredentialAccount: boolean;
    hasGoogleAccount: boolean;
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

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);

  const [sendingVerification, setSendingVerification] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const inputClass = "glass-input";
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

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (newPassword !== confirmNewPassword) {
      setFeedback({
        type: "err",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setChangingPassword(true);
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions,
    });
    setChangingPassword(false);

    if (error) {
      setFeedback({
        type: "err",
        text:
          error.code === "INVALID_PASSWORD"
            ? "Kata sandi saat ini tidak sesuai."
            : error.message || "Gagal memperbarui kata sandi.",
      });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setFeedback({
      type: "ok",
      text: "Kata sandi berhasil diperbarui.",
    });
  }

  async function handleSendVerificationEmail() {
    setFeedback(null);
    setSendingVerification(true);
    const { error } = await authClient.sendVerificationEmail({
      email: userProfile.email,
      callbackURL: "/settings",
    });
    setSendingVerification(false);

    if (error) {
      setFeedback({
        type: "err",
        text: error.message || "Gagal mengirim email verifikasi.",
      });
      return;
    }

    setFeedback({
      type: "ok",
      text: `Tautan verifikasi telah dikirim ke ${userProfile.email}.`,
    });
  }

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (deleteConfirmText.trim() !== "HAPUS") {
      setFeedback({
        type: "err",
        text: "Ketik kata HAPUS dengan huruf kapital untuk konfirmasi.",
      });
      return;
    }

    if (security.hasCredentialAccount && !deletePassword) {
      setFeedback({
        type: "err",
        text: "Masukkan kata sandi akun untuk konfirmasi penghapusan.",
      });
      return;
    }

    setDeletingAccount(true);
    const { error } = await authClient.deleteUser(
      security.hasCredentialAccount ? { password: deletePassword } : {}
    );

    if (error) {
      setDeletingAccount(false);
      setFeedback({
        type: "err",
        text:
          error.code === "INVALID_PASSWORD"
            ? "Kata sandi yang kamu masukkan salah."
            : error.code === "SESSION_EXPIRED"
              ? "Sesi login sudah lebih dari 24 jam. Keluar lalu masuk ulang terlebih dahulu sebelum menghapus akun."
              : error.message || "Gagal menghapus akun.",
      });
      return;
    }

    window.location.href = "/";
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {feedback ? (
          <div
            className={`p-3.5 rounded-xl text-xs font-medium border ${
              feedback.type === "ok"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300"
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

        {/* Password & Security Card */}
        <div className="rounded-2xl glass-panel p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <KeyRound className="h-4 w-4 text-neutral-500 mt-1 shrink-0" />
            <div>
              <h3 className="font-semibold text-base tracking-tight">
                Ganti Kata Sandi
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                {security.hasCredentialAccount
                  ? "Perbarui kata sandi login email kamu dan cabut sesi perangkat lain jika diperlukan."
                  : "Akun ini terdaftar melalui login Google tanpa kata sandi lokal."}
              </p>
            </div>
          </div>

          {security.hasCredentialAccount ? (
            <form onSubmit={handleChangePassword} className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Kata Sandi Saat Ini
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Kata sandi lama"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 karakter"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Konfirmasi Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Ketik ulang"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={revokeOtherSessions}
                    onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                    className="h-3.5 w-3.5 accent-black dark:accent-white"
                  />
                  Keluarkan sesi aktif di perangkat lain
                </label>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="inline-flex items-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium px-4 py-2 text-xs transition"
                >
                  {changingPassword ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Perbarui Kata Sandi
                </button>
              </div>
            </form>
          ) : null}
        </div>

        {/* Danger Zone: Self-Service Account Deletion */}
        <div className="rounded-2xl glass-panel border-rose-500/25 p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400 mt-1 shrink-0" />
              <div>
                <h3 className="font-semibold text-base tracking-tight text-rose-700 dark:text-rose-300">
                  Hapus Akun Permanen
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Menghapus seluruh lamaran, riwayat status, jadwal interview,
                  kontak rekruter, dan file CV di penyimpanan secara permanen.
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>

            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 px-3.5 py-2 text-xs font-medium transition"
              >
                Hapus Akun
              </button>
            ) : null}
          </div>

          {showDeleteConfirm ? (
            <form
              onSubmit={handleDeleteAccount}
              className="pt-3 border-t border-black/10 dark:border-white/10 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Ketik <strong>HAPUS</strong> untuk konfirmasi
                  </label>
                  <input
                    type="text"
                    required
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="HAPUS"
                    className={inputClass}
                  />
                </div>

                {security.hasCredentialAccount ? (
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                      Kata Sandi Akun
                    </label>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className={inputClass}
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText("");
                    setDeletePassword("");
                  }}
                  className="rounded-xl glass-subtle px-3.5 py-2 text-xs font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={
                    deletingAccount || deleteConfirmText.trim() !== "HAPUS"
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 px-4 py-2 text-xs font-medium transition"
                >
                  {deletingAccount ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  Konfirmasi Hapus Permanen
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {/* Account Summary Card */}
      <div className="rounded-2xl glass-panel p-5 sm:p-6 h-fit space-y-4">
        <div>
          <span className="text-xs text-neutral-500 font-medium">
            Ringkasan Akun
          </span>
          <h2 className="text-base font-semibold tracking-tight mt-0.5 truncate">
            {userProfile.name}
          </h2>
          <p className="text-xs text-neutral-500 truncate">
            {userProfile.email}
          </p>
        </div>

        <div className="p-3.5 rounded-xl glass-subtle space-y-2.5 text-xs tabular-nums">
          <div className="flex justify-between">
            <span className="text-neutral-500">Lamaran Aktif</span>
            <span className="font-semibold">{usage.activeApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Total Lamaran</span>
            <span className="font-semibold">{usage.totalApplications}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Dokumen CV</span>
            <span className="font-semibold">{usage.documentsCount}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-black/10 dark:border-white/10">
            <span className="text-neutral-500">Verifikasi Email</span>
            <span
              className={`font-medium ${
                userProfile.emailVerified
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {userProfile.emailVerified ? "Terverifikasi" : "Belum verifikasi"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Email Resend</span>
            <span
              className={`font-medium ${
                resendConfigured
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-neutral-500"
              }`}
            >
              {resendConfigured ? "Terhubung" : "Belum diatur"}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-neutral-500 leading-relaxed">
          Lamaran aktif menghitung semua status selain <strong>Wishlist</strong>
          , <strong>Rejected</strong>, dan <strong>Ghosted</strong>.
        </p>

        {!userProfile.emailVerified ? (
          <button
            type="button"
            disabled={sendingVerification || !resendConfigured}
            onClick={handleSendVerificationEmail}
            className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-xl glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] disabled:opacity-60 text-xs font-medium transition cursor-pointer"
          >
            {sendingVerification ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <MailCheck className="h-3.5 w-3.5" />
            )}
            Kirim Email Verifikasi
          </button>
        ) : null}

        {security.hasGoogleAccount ? (
          <div className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-xl glass-subtle text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Akun Google Terhubung
          </div>
        ) : (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              setFeedback(null);
              authClient.linkSocial({
                provider: "google",
                callbackURL: "/settings",
              });
            }}
            className="w-full inline-flex items-center justify-center gap-2 h-9 rounded-xl glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] text-xs font-medium transition cursor-pointer"
          >
            <Link2 className="h-3.5 w-3.5" />
            Hubungkan Akun Google
          </button>
        )}
      </div>
    </div>
  );
}

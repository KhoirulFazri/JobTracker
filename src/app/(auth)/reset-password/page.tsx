"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-sm mx-auto mb-4 flex items-center justify-between">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black dark:hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Halaman masuk
        </Link>
        <ThemeToggle />
      </div>

      <Suspense
        fallback={
          <div className="text-center text-sm text-neutral-500">
            Memuat formulir reset...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const tokenError = searchParams.get("error");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isInvalidLink = !token || Boolean(tokenError);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Token reset tidak ditemukan.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await authClient.resetPassword({
      newPassword,
      token,
    });

    if (resetError) {
      setError(
        resetError.message ||
          "Tautan reset sudah kedaluwarsa atau tidak valid. Minta tautan baru."
      );
      setLoading(false);
      return;
    }

    router.push("/sign-in?reset=success");
  }

  return (
    <div className="w-full max-w-sm mx-auto rounded-2xl glass-panel anim-fade-up p-6 sm:p-8">
      <div className="mb-6">
        <BrandLogo size="md" />
      </div>

      <h1 className="text-xl font-semibold tracking-tight">
        Buat kata sandi baru
      </h1>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
        Masukkan kata sandi baru untuk akun JobTracker kamu.
      </p>

      {isInvalidLink ? (
        <div className="mt-6 space-y-4">
          <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs leading-relaxed">
            Tautan reset kata sandi tidak valid atau sudah kedaluwarsa. Silakan
            minta tautan baru.
          </div>
          <Link
            href="/forgot-password"
            className="w-full inline-flex items-center justify-center rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-medium py-2.5 text-sm transition"
          >
            Minta Tautan Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error ? (
            <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs font-medium">
              {error}
            </div>
          ) : null}

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Kata Sandi Baru
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Ulangi Kata Sandi Baru
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang kata sandi baru"
              className="glass-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium py-2.5 text-sm transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      )}
    </div>
  );
}

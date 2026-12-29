"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: reqError } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });

    setLoading(false);

    if (reqError) {
      setError(
        reqError.message || "Gagal memproses permintaan reset kata sandi."
      );
      return;
    }

    setSent(true);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-sm mx-auto mb-4 flex items-center justify-between">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black dark:hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali masuk
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm mx-auto rounded-2xl glass-panel anim-fade-up p-6 sm:p-8">
        <div className="mb-6">
          <BrandLogo size="md" />
        </div>

        <h1 className="text-xl font-semibold tracking-tight">
          Lupa kata sandi
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Masukkan email akun kamu untuk menerima tautan pembuat kata sandi
          baru.
        </p>

        {error ? (
          <div className="mt-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        ) : null}

        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                Jika email <strong>{email}</strong> terdaftar di JobTracker,
                tautan reset kata sandi telah dikirim. Periksa kotak masuk atau
                folder spam kamu.
              </div>
            </div>

            <Link
              href="/sign-in"
              className="w-full inline-flex items-center justify-center rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-medium py-2.5 text-sm transition"
            >
              Kembali ke Halaman Masuk
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
                Alamat Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="glass-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium py-2.5 text-sm transition"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? "Mengirim..." : "Kirim Tautan Reset"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

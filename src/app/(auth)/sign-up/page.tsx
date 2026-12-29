"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { BrandLogo } from "@/components/brand-logo";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: "/dashboard",
    });

    if (signUpError) {
      setError(
        signUpError.message ||
          "Gagal mendaftarkan akun. Periksa kembali data kamu."
      );
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-sm mx-auto mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black dark:hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Beranda
        </Link>
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm mx-auto rounded-2xl glass-panel anim-fade-up p-6 sm:p-8">
        <div className="mb-6">
          <BrandLogo size="md" />
        </div>

        <h1 className="text-xl font-semibold tracking-tight">Buat akun</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Gratis penuh untuk mencatat lamaran, jadwal, dan versi CV.
        </p>

        {error ? (
          <div className="mt-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs space-y-1.5">
            <p className="font-medium">{error}</p>
            {error.includes(".env.local") || error.includes("db:push") ? (
              <Link
                href="/setup"
                className="inline-block font-semibold underline"
              >
                Buka Panduan Konfigurasi (/setup)
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6">
          <GoogleSignInButton
            callbackURL="/dashboard"
            onError={(msg) => setError(msg)}
          />
        </div>

        <div className="relative my-5 flex items-center">
          <div className="flex-1 border-t border-black/10 dark:border-white/10" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-neutral-400">
            atau
          </span>
          <div className="flex-1 border-t border-black/10 dark:border-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Budi Santoso"
              className="glass-input"
            />
          </div>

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

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
              Kata Sandi (min. 8 karakter)
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="glass-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-black hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black disabled:opacity-60 font-medium py-2.5 text-sm transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? "Membuat Akun..." : "Daftar Akun"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
          Sudah memiliki akun?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-black dark:text-white hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

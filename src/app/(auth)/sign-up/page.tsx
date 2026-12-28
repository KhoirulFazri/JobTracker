"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, Loader2, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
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

      <div className="w-full max-w-sm mx-auto rounded-2xl glass-panel p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="h-8 w-8 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="font-semibold text-base tracking-tight">
            JobTracker
          </span>
        </div>

        <h1 className="text-xl font-semibold tracking-tight">Buat akun baru</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Akses gratis untuk mengelola seluruh lamaran, jadwal interview, dan
          dokumen CV tanpa batas.
        </p>

        {error ? (
          <div className="mt-4 p-3 rounded-xl border border-black/30 dark:border-white/30 bg-black/[0.06] dark:bg-white/[0.08] text-xs space-y-1.5">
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              className="w-full rounded-xl glass-subtle px-3.5 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 focus:border-black/40 dark:focus:border-white/40 transition"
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
              className="w-full rounded-xl glass-subtle px-3.5 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 focus:border-black/40 dark:focus:border-white/40 transition"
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
              className="w-full rounded-xl glass-subtle px-3.5 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 focus:border-black/40 dark:focus:border-white/40 transition"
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

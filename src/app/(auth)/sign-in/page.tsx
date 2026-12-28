"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Briefcase, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-4 py-12">
      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Memuat halaman masuk...</div>
        }
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
      callbackURL: nextUrl,
    });

    if (signInError) {
      setError(
        signInError.message || "Email atau kata sandi tidak sesuai."
      );
      setLoading(false);
      return;
    }

    router.push(nextUrl);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-2.5 mb-6">
        <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
          <Briefcase className="h-5 w-5" />
        </div>
        <Link href="/" className="font-bold text-lg tracking-tight">
          LacakKarir
        </Link>
      </div>

      <h1 className="text-2xl font-bold">Masuk ke Akun</h1>
      <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
        Pantau progres lamaran dan jadwal interview kamu.
      </p>

      {error ? (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm space-y-1.5">
          <p>{error}</p>
          {error.includes(".env.local") || error.includes("db:push") ? (
            <Link
              href="/setup"
              className="inline-block font-semibold underline"
            >
              Buka Panduan Konfigurasi (/setup) →
            </Link>
          ) : null}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Email</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Kata Sandi</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 text-sm transition"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600 dark:text-zinc-400">
        Belum punya akun?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-blue-600 hover:underline"
        >
          Daftar gratis
        </Link>
      </p>
    </div>
  );
}

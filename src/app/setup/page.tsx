import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowLeft, Database } from "lucide-react";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/db";

export default function SetupPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-zinc-400 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Konfigurasi Environment</h1>
              <p className="text-sm text-slate-500">
                Hubungkan Neon Postgres, Better Auth, Vercel Blob, dan Resend
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="py-6 text-sm text-slate-500">
                Memeriksa status environment...
              </div>
            }
          >
            <EnvStatusList />
          </Suspense>

          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-zinc-800 space-y-3 text-sm">
            <p className="font-semibold">Langkah cepat menjalankan secara lokal:</p>
            <ol className="list-decimal list-inside space-y-2 text-slate-600 dark:text-zinc-300">
              <li>
                Salin <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">.env.example</code> menjadi{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">.env.local</code>
              </li>
              <li>
                Isi <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">DATABASE_URL</code> dari Neon Postgres &{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">BETTER_AUTH_SECRET</code>
              </li>
              <li>
                Jalankan migrasi skema:{" "}
                <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800">npm run db:push</code>
              </li>
              <li>
                Buka halaman{" "}
                <Link href="/sign-up" className="text-blue-600 underline">
                  Daftar Akun
                </Link>{" "}
                untuk mulai menggunakan aplikasi.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

async function EnvStatusList() {
  await connection();
  const checks = [
    {
      key: "DATABASE_URL",
      label: "Neon Postgres Database",
      required: true,
      configured: isDatabaseConfigured(),
    },
    {
      key: "BETTER_AUTH_SECRET",
      label: "Better Auth Secret Key",
      required: true,
      configured: Boolean(process.env.BETTER_AUTH_SECRET),
    },
    {
      key: "BLOB_READ_WRITE_TOKEN",
      label: "Vercel Blob (Document Vault CV/PDF)",
      required: false,
      configured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    },
    {
      key: "RESEND_API_KEY",
      label: "Resend API (Email Pengingat Interview)",
      required: false,
      configured: Boolean(process.env.RESEND_API_KEY),
    },
  ];

  return (
    <div className="space-y-2.5 mt-4">
      {checks.map((item) => (
        <div
          key={item.key}
          className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/50"
        >
          <div>
            <p className="text-sm font-medium">{item.label}</p>
            <p className="text-xs font-mono text-slate-500">{item.key}</p>
          </div>
          {item.configured ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full">
              <AlertCircle className="h-3.5 w-3.5" />
              {item.required ? "Wajib diisi" : "Opsional"}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

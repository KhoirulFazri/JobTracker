import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowLeft, Database } from "lucide-react";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/db";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SetupPage() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black dark:hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-2xl glass-panel p-6 sm:p-8">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="h-10 w-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                Status Infrastruktur & Environment
              </h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Pemeriksaan koneksi Neon Postgres, Better Auth, Vercel Blob, dan
                Resend
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="py-6 text-sm text-neutral-500">
                Memeriksa status environment...
              </div>
            }
          >
            <EnvStatusList />
          </Suspense>

          <div className="mt-6 pt-6 border-t border-black/10 dark:border-white/10 space-y-3 text-sm">
            <p className="font-semibold text-xs uppercase tracking-wider text-neutral-500">
              Panduan Menjalankan Lokal
            </p>
            <ol className="list-decimal list-inside space-y-2 text-neutral-600 dark:text-neutral-300 text-xs leading-relaxed">
              <li>
                Salin{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] font-mono">
                  .env.example
                </code>{" "}
                menjadi{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] font-mono">
                  .env.local
                </code>
              </li>
              <li>
                Isi{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] font-mono">
                  DATABASE_URL
                </code>{" "}
                dari Neon Postgres serta{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] font-mono">
                  BETTER_AUTH_SECRET
                </code>
              </li>
              <li>
                Sinkronkan tabel database dengan perintah{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] font-mono">
                  npm run db:push
                </code>
              </li>
              <li>
                Buka halaman{" "}
                <Link
                  href="/sign-up"
                  className="font-semibold text-black dark:text-white underline"
                >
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
      configured: Boolean(
        process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
      ),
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
          className="flex items-center justify-between p-3.5 rounded-xl glass-subtle"
        >
          <div>
            <p className="text-sm font-medium">{item.label}</p>
            <p className="text-xs font-mono text-neutral-500 mt-0.5">
              {item.key}
            </p>
          </div>
          {item.configured ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-500/12 text-emerald-800 border border-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Aktif
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-amber-500/12 text-amber-800 border border-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25 px-2.5 py-1 rounded-full">
              <AlertCircle className="h-3.5 w-3.5" />
              {item.required ? "Wajib diisi" : "Opsional"}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

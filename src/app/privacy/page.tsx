import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export default function PrivacyPage() {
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

        <article className="rounded-2xl glass-panel p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <BrandLogo size="sm" />
            <h1 className="text-2xl font-semibold tracking-tight pt-2">
              Kebijakan Privasi
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Diperbarui: 29 Desember 2026
            </p>
          </div>

          <section className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <h2 className="font-semibold text-black dark:text-white">
              1. Data yang Kami Kumpulkan
            </h2>
            <p>
              Saat kamu masuk menggunakan akun Google atau email, JobTracker
              hanya menyimpan nama, alamat email, serta data lamaran kerja,
              jadwal interview, kontak rekruter, dan dokumen CV yang kamu
              tambahkan sendiri ke dalam workspace.
            </p>
          </section>

          <section className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <h2 className="font-semibold text-black dark:text-white">
              2. Penggunaan Data
            </h2>
            <p>
              Data digunakan semata-mata untuk menampilkan pipeline lamaran,
              menghitung statistik progres kamu, dan mengirimkan email pengingat
              jadwal interview sesuai pengaturan akun. Kami tidak menjual atau
              membagikan data pribadi kamu ke pihak ketiga untuk iklan.
            </p>
          </section>

          <section className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
            <h2 className="font-semibold text-black dark:text-white">
              3. Penyimpanan & Penghapusan
            </h2>
            <p>
              Data tersimpan di database Neon Postgres dan file dokumen CV di
              Vercel Blob. Kamu dapat menghapus lamaran, jadwal, dokumen, atau
              seluruh akun beserta datanya secara permanen kapan saja melalui
              menu <strong>Pengaturan</strong> di aplikasi, atau menghubungi{" "}
              <a
                href="mailto:khoirulfazri16@gmail.com"
                className="font-medium underline text-black dark:text-white"
              >
                khoirulfazri16@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}

import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Briefcase,
  CalendarClock,
  FileText,
  TrendingUp,
  BellRing,
  Ghost,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-nav border-b border-black/10 dark:border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="group">
            <BrandLogo
              size="sm"
              className="transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/sign-in"
              className="text-xs font-medium text-neutral-600 hover:text-black dark:text-neutral-400 dark:hover:text-white px-3 py-2 rounded-lg transition"
            >
              Masuk
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black px-3.5 py-2 rounded-lg transition"
            >
              Daftar Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-16 sm:pt-24 sm:pb-20">
          <div className="max-w-2xl anim-fade-up">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Web app responsif · Gratis tanpa batas kuota
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1]">
              Catat lamaran, jadwal interview, dan versi CV di satu tempat.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl">
              Pengganti spreadsheet lamaran yang lebih rapi. Riwayat status
              tersimpan sejak awal, jadwal tes dikirim lewat email, dan lamaran
              tanpa kabar dipisah dari penolakan resmi.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link
                href="/sign-up"
                className="inline-flex items-center justify-center gap-2 h-10 bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-black font-medium px-5 rounded-xl transition text-sm"
              >
                Buat Akun
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-1.5 h-10 glass-panel hover:bg-white/95 dark:hover:bg-white/[0.08] font-medium px-5 rounded-xl transition text-sm"
              >
                Buka Dashboard
                <ArrowUpRight className="h-4 w-4 text-neutral-500" />
              </Link>
            </div>
          </div>

          {/* Feature Grid */}
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 anim-fade-up anim-stagger-2">
            <FeatureItem
              icon={<TrendingUp className="h-4 w-4" />}
              title="Rasio dari riwayat status"
              description="Lamaran yang sempat masuk interview lalu ditolak tetap terhitung di statistik interview."
            />
            <FeatureItem
              icon={<CalendarClock className="h-4 w-4" />}
              title="Banyak jadwal per lamaran"
              description="Pisahkan jadwal HR, tes teknis, dan interview user lengkap dengan link meeting."
            />
            <FeatureItem
              icon={<BellRing className="h-4 w-4" />}
              title="Pengingat via email"
              description="Email otomatis dikirim sebelum jadwal dimulai supaya tidak lupa saat aplikasi sedang ditutup."
            />
            <FeatureItem
              icon={<Ghost className="h-4 w-4" />}
              title="Rejected vs Ghosted"
              description="Penolakan resmi tidak tercampur dengan tanpa kabar. Ada saran otomatis setelah 30 hari."
            />
            <FeatureItem
              icon={<FileText className="h-4 w-4" />}
              title="Arsip versi CV"
              description="Simpan beberapa versi CV atau cover letter lalu tautkan ke tiap posisi yang dilamar."
            />
            <FeatureItem
              icon={<Briefcase className="h-4 w-4" />}
              title="Kanban & tampilan HP"
              description="Drag-and-drop di laptop, tampilan kartu dengan ubah status cepat di layar HP."
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-black/10 dark:border-white/10 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <span className="font-medium text-black dark:text-white">
            JobTracker
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy"
              className="hover:text-black dark:hover:text-white transition"
            >
              Privasi
            </Link>
            <Link
              href="/setup"
              className="hover:text-black dark:hover:text-white transition"
            >
              Status Sistem
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl glass-panel glass-interactive p-5">
      <div className="h-8 w-8 rounded-lg glass-subtle text-black dark:text-white flex items-center justify-center mb-3.5">
        {icon}
      </div>
      <h2 className="font-semibold text-sm tracking-tight">{title}</h2>
      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1.5 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

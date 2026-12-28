import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Briefcase,
  CalendarClock,
  FileText,
  TrendingUp,
  BellRing,
  Ghost,
  Check,
  ArrowRight,
  ArrowUpRight,
  Smartphone,
  Layers,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 flex items-center justify-center shadow-2xs transition group-hover:scale-105">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="font-semibold text-base tracking-tight">
              LacakKarir
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
            <a
              href="#fitur"
              className="hover:text-zinc-950 dark:hover:text-zinc-100 transition"
            >
              Fitur
            </a>
            <a
              href="#alur"
              className="hover:text-zinc-950 dark:hover:text-zinc-100 transition"
            >
              Cara Kerja
            </a>
            <a
              href="#akses"
              className="hover:text-zinc-950 dark:hover:text-zinc-100 transition"
            >
              Akses Gratis
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/sign-in"
              className="text-sm font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 px-3 py-2 rounded-lg transition"
            >
              Masuk
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 px-4 py-2 rounded-lg transition shadow-2xs"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-zinc-200/70 dark:border-zinc-900 bg-grid-neutral">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium shadow-2xs mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Responsif penuh di laptop & ponsel tanpa instalasi terpisah
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.08] text-zinc-950 dark:text-zinc-50">
                Kelola setiap lamaran kerja dengan presisi dan ketenangan.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                Ruang kerja modern untuk memantau pipeline lamaran, menyimpan
                riwayat tahapan sejak awal, menjadwalkan interview berjenjang
                dengan pengingat email, dan menata versi CV dalam satu tempat.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/sign-up"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 font-medium px-6 py-3 rounded-xl shadow-xs transition text-sm"
                >
                  Buat Akun Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-100/80 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium px-6 py-3 rounded-xl transition text-sm"
                >
                  Buka Workspace
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                </Link>
              </div>
            </div>

            {/* Minimalist Product Preview Mockup */}
            <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.08)] backdrop-blur overflow-hidden">
              <div className="h-11 px-4 border-b border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-950/50">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                </div>
                <span className="text-[11px] font-medium text-zinc-400 tracking-wide">
                  Workspace Ringkasan · LacakKarir
                </span>
                <span className="text-[11px] font-medium text-zinc-500">
                  Real-time Sync
                </span>
              </div>

              <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <PreviewStat
                  label="Lamaran Aktif"
                  value="12"
                  detail="4 dalam tahap interview minggu ini"
                />
                <PreviewStat
                  label="Rasio Interview (Riwayat)"
                  value="42.8%"
                  detail="Tetap menghitung lamaran yang berakhir ditolak"
                />
                <PreviewStat
                  label="Deteksi Tanpa Kabar"
                  value="30 Hari"
                  detail="Pemisahan otomatis Ghosted dari Rejected"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bento Feature Grid */}
        <section id="fitur" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              Arsitektur Produk
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2">
              Dirancang khusus untuk alur rekrutmen dunia nyata.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
              Bukan sekadar tabel catatan biasa. Setiap metrik dan pengingat
              mengikuti tahapan seleksi dari awal melamar hingga keputusan akhir.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FeatureCard
              icon={<TrendingUp className="h-4 w-4" />}
              title="Analitik Berbasis Riwayat"
              description="Setiap perpindahan status tersimpan sejak awal. Lamaran yang sudah mencapai interview lalu ditolak tetap dihitung dalam rasio interview."
            />
            <FeatureCard
              icon={<CalendarClock className="h-4 w-4" />}
              title="Multi-Jadwal per Lamaran"
              description="Catat HR Screening, Technical Test, User Interview, hingga Offering Call secara terpisah lengkap dengan tautan meeting dan catatan."
            />
            <FeatureCard
              icon={<BellRing className="h-4 w-4" />}
              title="Pengingat Email Otomatis"
              description="Sistem memeriksa agenda secara terjadwal dan mengirimkan email sebelum sesi dimulai agar tidak ada tahapan penting yang terlewat."
            />
            <FeatureCard
              icon={<Ghost className="h-4 w-4" />}
              title="Rejected & Ghosted Terpisah"
              description="Bedakan penolakan resmi dengan lamaran tanpa kabar. Otomatis memberikan saran Ghosted saat 30 hari berlalu tanpa pembaruan."
            />
            <FeatureCard
              icon={<FileText className="h-4 w-4" />}
              title="Document Vault CV"
              description="Simpan berbagai versi CV dan Cover Letter di cloud storage serta tautkan ke masing-masing lamaran sebagai referensi cepat."
            />
            <FeatureCard
              icon={<Smartphone className="h-4 w-4" />}
              title="Adaptif di Laptop & Ponsel"
              description="Papan Kanban drag-and-drop yang lega di layar desktop, beralih mulus ke tampilan kartu dan navigasi bawah yang nyaman di ponsel."
            />
          </div>
        </section>

        {/* Workflow Steps */}
        <section
          id="alur"
          className="border-y border-zinc-200/80 dark:border-zinc-900 bg-white dark:bg-zinc-900/40"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Alur Kerja
                </p>
                <h2 className="text-2xl font-semibold tracking-tight mt-2">
                  Rapi sejak hari pertama mencari kerja.
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  Definisi lamaran aktif fokus pada proses yang benar-benar
                  berjalan, yaitu seluruh status selain Wishlist, Rejected, dan
                  Ghosted.
                </p>
              </div>

              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StepItem
                  step="01"
                  title="Simpan & Tautkan CV"
                  text="Unggah versi CV ke Document Vault lalu catat posisi incaran beserta kisaran gaji dan sumber lowongan."
                />
                <StepItem
                  step="02"
                  title="Susun Jadwal Tahapan"
                  text="Tambahkan jadwal HR, tes teknis, hingga interview user. Terima pengingat email otomatis sebelum waktunya."
                />
                <StepItem
                  step="03"
                  title="Evaluasi Konversi"
                  text="Pantau funnel respons HR, rasio interview dari riwayat status, serta bersihkan lamaran yang tanpa kabar."
                />
              </div>
            </div>
          </div>
        </section>

        {/* Free Full Access CTA */}
        <section id="akses" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-2xs">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium mb-4">
                <Layers className="h-3.5 w-3.5" />
                Akses Penuh Gratis
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Semua fitur terbuka gratis tanpa batas kuota.
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
                Tidak ada pembatasan jumlah lamaran aktif maupun versi dokumen
                CV. Fokus penuh pada persiapan interview dan negosiasi karier
                berikutnya.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-zinc-950 dark:text-zinc-100 shrink-0" />
                  Lamaran aktif & arsip tanpa batas
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-zinc-950 dark:text-zinc-100 shrink-0" />
                  Multi-jadwal & pengingat email
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-zinc-950 dark:text-zinc-100 shrink-0" />
                  Penyimpanan cloud Document Vault
                </span>
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 text-zinc-950 dark:text-zinc-100 shrink-0" />
                  Analitik konversi riwayat penuh
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                href="/sign-up"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 font-medium text-sm transition shadow-xs"
              >
                Daftar Akun Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 dark:border-zinc-900 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              LacakKarir
            </span>
            <span>·</span>
            <span>Manajemen Lamaran Kerja Modern</span>
          </div>
          <p>Next.js · TypeScript · Tailwind CSS · Neon Postgres</p>
        </div>
      </footer>
    </div>
  );
}

function PreviewStat({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 p-4">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </p>
      <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1.5">
        {value}
      </p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{detail}</p>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/70 p-6 transition hover:border-zinc-300 dark:hover:border-zinc-700">
      <div className="h-9 w-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-base tracking-tight">{title}</h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function StepItem({
  step,
  title,
  text,
}: {
  step: string;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-5">
      <span className="text-xs font-mono font-semibold text-zinc-400">
        {step}
      </span>
      <h3 className="font-semibold text-sm mt-2">{title}</h3>
      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
        {text}
      </p>
    </div>
  );
}

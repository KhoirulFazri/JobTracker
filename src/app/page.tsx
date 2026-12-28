import Link from "next/link";
import {
  Briefcase,
  CalendarClock,
  FileText,
  TrendingUp,
  BellRing,
  Ghost,
  CheckCircle2,
  ArrowRight,
  Smartphone,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">LacakKarir</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white px-3 py-2"
            >
              Masuk
            </Link>
            <Link
              href="/sign-up"
              className="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow-sm"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-medium mb-6">
            <Smartphone className="h-3.5 w-3.5" />
            Responsif penuh di Laptop & HP — Tanpa install aplikasi terpisah
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">
            Pantau Semua Lamaran Kerja Tanpa Ada Jadwal yang Terlewat
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Kanban interaktif di laptop, kartu ringkas di HP. Dilengkapi riwayat
            status sejak awal, multi-jadwal interview dengan pengingat email,
            deteksi otomatis lamaran <em>Ghosted</em>, dan Document Vault CV.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/sign-up"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl shadow-sm transition"
            >
              Buat Akun Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 font-medium px-6 py-3 rounded-xl transition"
            >
              Buka Dashboard
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              icon={<TrendingUp className="h-5 w-5 text-blue-600" />}
              title="Rasio Interview dari Riwayat"
              description="Setiap perpindahan status terekam sejak awal. Lamaran yang sempat interview lalu ditolak tetap masuk perhitungan rasio interview."
            />
            <FeatureCard
              icon={<CalendarClock className="h-5 w-5 text-indigo-600" />}
              title="Multi-Jadwal per Lamaran"
              description="Simpan jadwal HR Screening, Technical Test, hingga User Interview secara terpisah lengkap dengan tautan meeting & catatan persiapan."
            />
            <FeatureCard
              icon={<BellRing className="h-5 w-5 text-amber-600" />}
              title="Pengingat via Email"
              description="Tidak perlu buka dashboard terus-menerus. Sistem otomatis mengirim pengingat email sebelum jadwal interview dimulai."
            />
            <FeatureCard
              icon={<Ghost className="h-5 w-5 text-zinc-600 dark:text-zinc-300" />}
              title="Rejected vs Ghosted Terpisah"
              description="Statistik membedakan penolakan resmi dan tanpa kabar. Otomatis menyarankan status Ghosted bila 30 hari tanpa update."
            />
            <FeatureCard
              icon={<FileText className="h-5 w-5 text-emerald-600" />}
              title="Document Vault (CV & Surat)"
              description="Simpan beberapa versi CV PDF di cloud storage dan tautkan ke setiap lamaran supaya tahu persis dokumen mana yang dikirim."
            />
            <FeatureCard
              icon={<Smartphone className="h-5 w-5 text-rose-600" />}
              title="Nyaman di Laptop & HP"
              description="Kanban drag-and-drop di layar lebar, otomatis menjadi tampilan kartu dan navigasi bawah yang ramah jempol di layar HP."
            />
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-24">
          <div className="rounded-2xl border-2 border-blue-600 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Akses Penuh Gratis
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              100% Gratis — Tanpa Batas Kuota
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-2 max-w-xl mx-auto">
              Semua fitur terbuka penuh untuk setiap pengguna tanpa batasan
              jumlah lamaran aktif maupun dokumen CV.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-sm text-slate-700 dark:text-zinc-300 max-w-lg mx-auto">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                Lamaran aktif & arsip tanpa batas
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                Multi-jadwal interview & pengingat email
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                Document Vault CV & Cover Letter
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                Analitik rasio interview berbasis riwayat
              </div>
            </div>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition"
            >
              Daftar & Mulai Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-zinc-800 py-6 text-center text-xs text-slate-500">
        LacakKarir SaaS · Next.js + TypeScript + Tailwind + Neon Postgres
      </footer>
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
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs">
      <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mb-3.5">
        {icon}
      </div>
      <h3 className="font-semibold text-base">{title}</h3>
      <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

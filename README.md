# LacakKarir — Job Tracker SaaS Responsif

Aplikasi web SaaS multi-user untuk melacak lamaran kerja di laptop maupun HP tanpa aplikasi terpisah.

## Tech Stack
- **Framework:** Next.js 16 (App Router, Cache Components, `proxy.ts`) + TypeScript + Tailwind CSS
- **Database:** Neon Postgres + Drizzle ORM
- **Autentikasi:** Better Auth (tabel `user`, `session`, `account`, `verification` langsung di Neon Postgres)
- **Penyimpanan File (CV & Cover Letter):** Vercel Blob
- **Pengingat Email & Penjadwalan:** Resend + Vercel Schedules (`@vercel/schedules`)

## Fitur Utama
1. **Riwayat Status Sejak Awal (`application_status_history`)** — Rasio interview dihitung dari riwayat tahapan yang pernah dilewati, sehingga lamaran yang sempat interview lalu berakhir `Rejected` tetap terhitung.
2. **Multi-Jadwal per Lamaran (`application_schedules`)** — Satu lamaran dapat memiliki jadwal HR Screening, Technical Test, User Interview, hingga Offering Call secara terpisah.
3. **Pengingat via Email** — Vercel Schedules memeriksa jadwal mendatang setiap 30 menit dan mengirim pengingat email otomatis lewat Resend sesuai jam pengingat pilihan user.
4. **Pemisahan `Rejected` vs `Ghosted` + Saran Otomatis** — Statistik penolakan resmi dan tanpa kabar dipisah. Lamaran aktif tanpa update ≥ 30 hari (tanpa jadwal mendatang) otomatis disarankan menjadi `Ghosted`.
5. **100% Gratis untuk Semua User** — Seluruh fitur (lamaran aktif tanpa batas, Document Vault CV, multi-jadwal interview, dan pengingat email) terbuka gratis penuh. Lamaran aktif didefinisikan sebagai semua status selain `Wishlist`, `Rejected`, dan `Ghosted`.

## Cara Menjalankan Lokal

1. Salin template environment:
   ```bash
   cp .env.example .env.local
   ```
2. Isi `DATABASE_URL` (Neon Postgres) dan `BETTER_AUTH_SECRET`, serta opsional `BLOB_READ_WRITE_TOKEN` & `RESEND_API_KEY`.
3. Dorong skema ke Neon Postgres:
   ```bash
   npm run db:push
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Jalankan unit test aturan bisnis:
   ```bash
   npm test
   ```

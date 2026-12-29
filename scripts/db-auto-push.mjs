import { execSync } from "node:child_process";
import { neon } from "@neondatabase/serverless";

const url = (
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || ""
).trim();

if (
  url &&
  !url.includes("ep-example.") &&
  (url.startsWith("postgres://") || url.startsWith("postgresql://"))
) {
  console.log("[db-auto-push] DATABASE_URL terdeteksi, menyinkronkan skema Drizzle ke Neon Postgres...");
  execSync("npx drizzle-kit push", { stdio: "inherit" });

  // Tandai email akun pemilik terverifikasi agar Google OAuth bisa langsung tertaut ke akun lama
  const sql = neon(url);
  await sql`
    UPDATE "user"
    SET email_verified = true
    WHERE lower(email) = 'kocheng16@gmail.com' AND email_verified = false
  `;
} else {
  console.log("[db-auto-push] DATABASE_URL belum diatur, melewati sinkronisasi skema database.");
}

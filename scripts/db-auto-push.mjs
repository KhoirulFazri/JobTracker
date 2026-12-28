import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL?.trim();

if (
  url &&
  !url.includes("ep-example.") &&
  (url.startsWith("postgres://") || url.startsWith("postgresql://"))
) {
  console.log("[db-auto-push] DATABASE_URL terdeteksi, menyinkronkan skema Drizzle ke Neon Postgres...");
  execSync("npx drizzle-kit push", { stdio: "inherit" });
  execSync("node scripts/import-kocheng16.mjs", { stdio: "inherit" });
} else {
  console.log("[db-auto-push] DATABASE_URL belum diatur, melewati sinkronisasi skema database.");
}

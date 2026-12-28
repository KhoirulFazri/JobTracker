import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { isDatabaseConfigured } from "@/db";

const MISSING_DB_MESSAGE =
  "Database Neon belum dikonfigurasi. Isi DATABASE_URL di file .env.local lalu jalankan `npm run db:push` (lihat halaman /setup).";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ message: MISSING_DB_MESSAGE }, { status: 503 });
  }
  return toNextJsHandler(getAuth()).GET(request);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json({ message: MISSING_DB_MESSAGE }, { status: 503 });
  }
  try {
    const res = await toNextJsHandler(getAuth()).POST(request);
    if (res.status >= 400) {
      const cloned = res.clone();
      const text = await cloned.text();
      console.error(`[auth POST ${res.status}]`, request.url, text.slice(0, 300));
      if (
        res.status >= 500 &&
        (text.includes('relation "user" does not exist') ||
          text.includes("does not exist"))
      ) {
        return Response.json(
          {
            message:
              "Tabel database belum dibuat di Neon Postgres. Jalankan `npm run db:push` di terminal terlebih dahulu.",
          },
          { status: 503 }
        );
      }
    }
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("does not exist")) {
      return Response.json(
        {
          message:
            "Tabel database belum dibuat di Neon Postgres. Jalankan `npm run db:push` di terminal terlebih dahulu.",
        },
        { status: 503 }
      );
    }
    return Response.json(
      {
        message:
          msg ||
          "Gagal terhubung ke Neon Postgres. Pastikan DATABASE_URL valid dan sudah menjalankan `npm run db:push`.",
      },
      { status: 500 }
    );
  }
}

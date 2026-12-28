import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { isDatabaseConfigured } from "@/db";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: "DATABASE_URL belum dikonfigurasi di .env.local" },
      { status: 503 }
    );
  }
  return toNextJsHandler(getAuth()).GET(request);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: "DATABASE_URL belum dikonfigurasi di .env.local" },
      { status: 503 }
    );
  }
  return toNextJsHandler(getAuth()).POST(request);
}

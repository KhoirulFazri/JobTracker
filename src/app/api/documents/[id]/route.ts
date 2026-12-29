import { get } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { getSessionOrNull } from "@/lib/auth";

const SAFE_SERVE_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionOrNull();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await context.params;
  const db = getDb();
  const doc = await db.query.documents.findFirst({
    where: and(eq(documents.id, id), eq(documents.userId, session.user.id)),
  });

  if (!doc) {
    return new Response("Not Found", { status: 404 });
  }

  const contentType = SAFE_SERVE_TYPES.has(doc.mimeType)
    ? doc.mimeType
    : "application/octet-stream";
  const disposition =
    contentType === "application/pdf" ? "inline" : "attachment";
  const encodedName = encodeURIComponent(doc.fileName);

  try {
    const privateResult = await get(doc.blobPathname, { access: "private" });
    if (privateResult && privateResult.statusCode === 200) {
      return new Response(privateResult.stream, {
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `${disposition}; filename="${encodedName}"`,
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "no-referrer",
          "Cache-Control": "private, no-store",
        },
      });
    }
  } catch {
    // Store bertipe public: redirect ke URL blob hanya jika skema https
  }

  if (!doc.blobUrl.startsWith("https://")) {
    return new Response("Invalid document URL", { status: 500 });
  }

  return Response.redirect(doc.blobUrl, 302);
}

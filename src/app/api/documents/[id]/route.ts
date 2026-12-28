import { get } from "@vercel/blob";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { getSessionOrNull } from "@/lib/auth";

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

  try {
    const privateResult = await get(doc.blobPathname, { access: "private" });
    if (privateResult && privateResult.statusCode === 200) {
      return new Response(privateResult.stream, {
        headers: {
          "Content-Type": doc.mimeType || "application/pdf",
          "Content-Disposition": `inline; filename="${encodeURIComponent(doc.fileName)}"`,
          "Cache-Control": "private, max-age=300",
        },
      });
    }
  } catch {
    // Store bertipe public: redirect ke URL blob
  }

  return Response.redirect(doc.blobUrl, 302);
}

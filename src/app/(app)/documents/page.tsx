import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { applications, documents } from "@/db/schema";
import { DocumentsManager } from "@/components/documents-manager";

export default function DocumentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Document Vault (CV & Surat Lamaran)
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
          Simpan berbagai versi CV atau Cover Letter di Vercel Blob dan tautkan
          ke lamaran spesifik.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-72 rounded-2xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
        }
      >
        <DocumentsContent />
      </Suspense>
    </div>
  );
}

async function DocumentsContent() {
  const currentUser = await requireUser();
  const db = getDb();

  const [userDocs, userApps] = await Promise.all([
    db
      .select()
      .from(documents)
      .where(eq(documents.userId, currentUser.id))
      .orderBy(desc(documents.createdAt)),
    db
      .select({ documentId: applications.documentId })
      .from(applications)
      .where(eq(applications.userId, currentUser.id)),
  ]);

  const usageCount = new Map<string, number>();
  for (const app of userApps) {
    if (app.documentId) {
      usageCount.set(app.documentId, (usageCount.get(app.documentId) ?? 0) + 1);
    }
  }

  const blobConfigured = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );

  return (
    <DocumentsManager
      blobConfigured={blobConfigured}
      documents={userDocs.map((d) => ({
        id: d.id,
        label: d.label,
        category: d.category,
        fileName: d.fileName,
        sizeBytes: d.sizeBytes,
        createdAt: d.createdAt.toISOString(),
        linkedApplicationsCount: usageCount.get(d.id) ?? 0,
      }))}
    />
  );
}

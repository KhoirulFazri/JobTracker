import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { and, asc, desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import {
  applications,
  applicationContacts,
  applicationSchedules,
  applicationStatusHistory,
  documents,
} from "@/db/schema";
import {
  STATUS_BADGE_CLASSES,
  STATUS_DOT_CLASSES,
  STATUS_LABELS,
  isSafeHttpUrl,
} from "@/lib/domain";
import { ApplicationDetailClient } from "@/components/application-detail-client";

export default function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-5">
      <Link
        href="/applications"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-black dark:hover:text-white transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Daftar Lamaran
      </Link>

      <Suspense
        fallback={
          <div className="h-96 rounded-2xl glass-panel animate-pulse" />
        }
      >
        <ApplicationDetailLoader paramsPromise={params} />
      </Suspense>
    </div>
  );
}

async function ApplicationDetailLoader({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const currentUser = await requireUser();
  const db = getDb();

  const app = await db.query.applications.findFirst({
    where: and(
      eq(applications.id, id),
      eq(applications.userId, currentUser.id)
    ),
  });

  if (!app) {
    notFound();
  }

  const [userDocs, appSchedules, appContacts, appHistory] = await Promise.all([
    db
      .select()
      .from(documents)
      .where(eq(documents.userId, currentUser.id))
      .orderBy(desc(documents.createdAt)),
    db
      .select()
      .from(applicationSchedules)
      .where(eq(applicationSchedules.applicationId, app.id))
      .orderBy(asc(applicationSchedules.scheduledAt)),
    db
      .select()
      .from(applicationContacts)
      .where(eq(applicationContacts.applicationId, app.id))
      .orderBy(desc(applicationContacts.createdAt)),
    db
      .select()
      .from(applicationStatusHistory)
      .where(eq(applicationStatusHistory.applicationId, app.id))
      .orderBy(desc(applicationStatusHistory.changedAt)),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {app.position}
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {app.companyName}
            {app.source ? ` · ${app.source}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isSafeHttpUrl(app.jobUrl) ? (
            <a
              href={app.jobUrl!}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full glass-subtle text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition"
            >
              Lowongan
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${STATUS_BADGE_CLASSES[app.status]}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_CLASSES[app.status]}`}
            />
            {STATUS_LABELS[app.status]}
          </span>
        </div>
      </div>

      <ApplicationDetailClient
        application={{
          id: app.id,
          companyName: app.companyName,
          position: app.position,
          status: app.status,
          workMode: app.workMode,
          location: app.location,
          jobUrl: app.jobUrl,
          source: app.source,
          salaryMin: app.salaryMin,
          salaryMax: app.salaryMax,
          currency: app.currency,
          notes: app.notes,
          documentId: app.documentId,
        }}
        documents={userDocs.map((d) => ({
          id: d.id,
          label: d.label,
          blobUrl: d.blobUrl,
        }))}
        schedules={appSchedules.map((s) => ({
          id: s.id,
          stage: s.stage,
          title: s.title,
          scheduledAt: s.scheduledAt.toISOString(),
          durationMinutes: s.durationMinutes,
          locationOrLink: s.locationOrLink,
          notes: s.notes,
          completed: s.completed,
          reminderSentAt: s.reminderSentAt
            ? s.reminderSentAt.toISOString()
            : null,
        }))}
        contacts={appContacts}
        history={appHistory.map((h) => ({
          id: h.id,
          fromStatus: h.fromStatus,
          toStatus: h.toStatus,
          note: h.note,
          changedAt: h.changedAt.toISOString(),
        }))}
      />
    </div>
  );
}

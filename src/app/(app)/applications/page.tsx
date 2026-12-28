import { Suspense } from "react";
import { desc, eq, asc } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { applications, applicationSchedules, documents } from "@/db/schema";
import { findGhostedSuggestions } from "@/lib/domain";
import { GhostedSuggestionsBanner } from "@/components/ghosted-suggestions-banner";
import {
  PipelineBoard,
  type PipelineCardItem,
} from "@/components/pipeline-board";

export default function ApplicationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Pipeline Lamaran
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Geser kartu di Kanban laptop atau perbarui status sekali sentuh di
          ponsel. Seluruh riwayat perubahan status tersimpan otomatis.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 rounded-2xl bg-zinc-100 dark:bg-zinc-900 animate-pulse" />
        }
      >
        <ApplicationsPipelineContent />
      </Suspense>
    </div>
  );
}

async function ApplicationsPipelineContent() {
  const currentUser = await requireUser();
  const db = getDb();

  const [userApps, userDocs, userSchedules] = await Promise.all([
    db
      .select()
      .from(applications)
      .where(eq(applications.userId, currentUser.id))
      .orderBy(desc(applications.lastActivityAt)),
    db
      .select()
      .from(documents)
      .where(eq(documents.userId, currentUser.id))
      .orderBy(desc(documents.createdAt)),
    db
      .select()
      .from(applicationSchedules)
      .where(eq(applicationSchedules.userId, currentUser.id))
      .orderBy(asc(applicationSchedules.scheduledAt)),
  ]);

  const now = new Date();
  const docMap = new Map(userDocs.map((d) => [d.id, d.label]));

  const nextScheduleByApp = new Map<
    string,
    { title: string; scheduledAt: Date }
  >();
  for (const sched of userSchedules) {
    if (
      !sched.completed &&
      sched.scheduledAt.getTime() >= now.getTime() &&
      !nextScheduleByApp.has(sched.applicationId)
    ) {
      nextScheduleByApp.set(sched.applicationId, {
        title: sched.title,
        scheduledAt: sched.scheduledAt,
      });
    }
  }

  const items: PipelineCardItem[] = userApps.map((app) => {
    const nextSched = nextScheduleByApp.get(app.id);
    return {
      id: app.id,
      companyName: app.companyName,
      position: app.position,
      status: app.status,
      workMode: app.workMode,
      location: app.location,
      jobUrl: app.jobUrl,
      salaryMin: app.salaryMin,
      salaryMax: app.salaryMax,
      currency: app.currency,
      documentLabel: app.documentId
        ? (docMap.get(app.documentId) ?? null)
        : null,
      nextScheduleTitle: nextSched?.title ?? null,
      nextScheduleAt: nextSched ? nextSched.scheduledAt.toISOString() : null,
      lastActivityAt: app.lastActivityAt.toISOString(),
    };
  });

  const suggestions = findGhostedSuggestions(
    userApps,
    userSchedules,
    now,
    currentUser.ghostedThresholdDays
  );

  return (
    <div className="space-y-5">
      <GhostedSuggestionsBanner
        suggestions={suggestions}
        thresholdDays={currentUser.ghostedThresholdDays}
      />
      <PipelineBoard
        initialItems={items}
        documents={userDocs.map((d) => ({
          id: d.id,
          label: d.label,
          category: d.category,
        }))}
      />
    </div>
  );
}

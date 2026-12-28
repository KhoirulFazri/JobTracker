import { Suspense } from "react";
import { asc, desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { applications, applicationSchedules } from "@/db/schema";
import { SchedulesManager } from "@/components/schedules-manager";

export default function SchedulesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Agenda Interview & Tes
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
          Satu lamaran dapat memiliki banyak jadwal (HR, Technical Test, User
          Interview) lengkap dengan pengingat email otomatis.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-80 rounded-2xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
        }
      >
        <SchedulesContent />
      </Suspense>
    </div>
  );
}

async function SchedulesContent() {
  const currentUser = await requireUser();
  const db = getDb();

  const [userSchedules, userApps] = await Promise.all([
    db
      .select()
      .from(applicationSchedules)
      .where(eq(applicationSchedules.userId, currentUser.id))
      .orderBy(asc(applicationSchedules.scheduledAt)),
    db
      .select({
        id: applications.id,
        companyName: applications.companyName,
        position: applications.position,
      })
      .from(applications)
      .where(eq(applications.userId, currentUser.id))
      .orderBy(desc(applications.lastActivityAt)),
  ]);

  const appMap = new Map(userApps.map((a) => [a.id, a]));
  const nowIso = new Date().toISOString();

  return (
    <SchedulesManager
      nowIso={nowIso}
      emailRemindersEnabled={currentUser.emailRemindersEnabled}
      reminderHoursBefore={currentUser.reminderHoursBefore}
      applicationOptions={userApps.map((a) => ({
        id: a.id,
        label: `${a.companyName} — ${a.position}`,
      }))}
      schedules={userSchedules
        .map((s) => {
          const app = appMap.get(s.applicationId);
          if (!app) return null;
          return {
            id: s.id,
            applicationId: s.applicationId,
            companyName: app.companyName,
            position: app.position,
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
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)}
    />
  );
}

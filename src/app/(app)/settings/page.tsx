import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { applications, documents } from "@/db/schema";
import { isActiveApplicationStatus } from "@/lib/domain";
import { SettingsClient } from "@/components/settings-client";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Pengaturan Akun & Pengingat
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-0.5">
          Kelola pengingat email interview dan ambang hari saran Ghosted kamu.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-80 rounded-2xl bg-slate-100 dark:bg-zinc-900 animate-pulse" />
        }
      >
        <SettingsLoader />
      </Suspense>
    </div>
  );
}

async function SettingsLoader() {
  const currentUser = await requireUser();
  const db = getDb();

  const [userApps, userDocs] = await Promise.all([
    db
      .select({ status: applications.status })
      .from(applications)
      .where(eq(applications.userId, currentUser.id)),
    db
      .select({ id: documents.id })
      .from(documents)
      .where(eq(documents.userId, currentUser.id)),
  ]);

  const activeApplications = userApps.filter((a) =>
    isActiveApplicationStatus(a.status)
  ).length;

  return (
    <SettingsClient
      userProfile={{
        name: currentUser.name,
        email: currentUser.email,
        emailRemindersEnabled: currentUser.emailRemindersEnabled,
        reminderHoursBefore: currentUser.reminderHoursBefore,
        ghostedThresholdDays: currentUser.ghostedThresholdDays,
      }}
      usage={{
        activeApplications,
        totalApplications: userApps.length,
        documentsCount: userDocs.length,
      }}
      resendConfigured={Boolean(process.env.RESEND_API_KEY)}
    />
  );
}

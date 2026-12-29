import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/db";
import { account, applications, documents } from "@/db/schema";
import { isActiveApplicationStatus } from "@/lib/domain";
import { SettingsClient } from "@/components/settings-client";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Profil akun, jadwal pengingat email, dan batas hari saran Ghosted.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-80 rounded-2xl glass-panel animate-pulse" />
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

  const [userApps, userDocs, userAccounts] = await Promise.all([
    db
      .select({ status: applications.status })
      .from(applications)
      .where(eq(applications.userId, currentUser.id)),
    db
      .select({ id: documents.id })
      .from(documents)
      .where(eq(documents.userId, currentUser.id)),
    db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, currentUser.id)),
  ]);

  const activeApplications = userApps.filter((a) =>
    isActiveApplicationStatus(a.status)
  ).length;
  const hasCredentialAccount = userAccounts.some(
    (a) => a.providerId === "credential"
  );
  const hasGoogleAccount = userAccounts.some((a) => a.providerId === "google");

  return (
    <SettingsClient
      userProfile={{
        name: currentUser.name,
        email: currentUser.email,
        emailVerified: currentUser.emailVerified,
        emailRemindersEnabled: currentUser.emailRemindersEnabled,
        reminderHoursBefore: currentUser.reminderHoursBefore,
        ghostedThresholdDays: currentUser.ghostedThresholdDays,
      }}
      security={{
        hasCredentialAccount,
        hasGoogleAccount,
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

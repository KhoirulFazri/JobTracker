import { cache } from "react";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { del } from "@vercel/blob";
import { metric } from "@vercel/functions";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import * as schema from "@/db/schema";
import {
  sendEmailVerificationLink,
  sendPasswordResetEmail,
} from "@/lib/email-reminders";

function createAuth() {
  const socialProviders: Record<
    string,
    { clientId: string; clientSecret: string }
  > = {};

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    socialProviders.github = {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    };
  }

  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    trustedOrigins: ["https://*.vercel.app", "http://localhost:3000"],
    onAPIError: {
      errorURL: "/sign-in",
    },
    emailAndPassword: {
      enabled: true,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user, url }) {
        await sendPasswordResetEmail({
          to: user.email,
          name: user.name,
          url,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail({ user, url }) {
        await sendEmailVerificationLink({
          to: user.email,
          name: user.name,
          url,
        });
      },
    },
    socialProviders,
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google", "github"],
      },
    },
    user: {
      deleteUser: {
        enabled: true,
        async beforeDelete(userToDelete) {
          try {
            const db = getDb();
            const userDocs = await db
              .select({ blobUrl: schema.documents.blobUrl })
              .from(schema.documents)
              .where(eq(schema.documents.userId, userToDelete.id));

            if (
              userDocs.length > 0 &&
              (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)
            ) {
              await Promise.allSettled(userDocs.map((d) => del(d.blobUrl)));
            }
            metric("accounts.deleted", 1, { outcome: "success" });
          } catch {
            metric("accounts.deleted", 1, { outcome: "blob_cleanup_error" });
          }
        },
      },
      additionalFields: {
        plan: {
          type: "string",
          required: false,
          defaultValue: "free",
          input: false,
        },
        emailRemindersEnabled: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
        reminderHoursBefore: {
          type: "number",
          required: false,
          defaultValue: 24,
          input: false,
        },
        ghostedThresholdDays: {
          type: "number",
          required: false,
          defaultValue: 30,
          input: false,
        },
      },
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    plugins: [nextCookies()],
  });
}

let _auth: ReturnType<typeof createAuth> | null = null;

export function getAuth() {
  if (!_auth) {
    _auth = createAuth();
  }
  return _auth;
}

export const getSessionOrNull = cache(async () => {
  if (!isDatabaseConfigured()) return null;
  try {
    const reqHeaders = await headers();
    if (!reqHeaders.get("cookie")?.includes("better-auth")) {
      return null;
    }
    return await getAuth().api.getSession({
      headers: reqHeaders,
    });
  } catch {
    return null;
  }
});

export const requireUser = cache(async () => {
  if (!isDatabaseConfigured()) {
    redirect("/setup");
  }
  const session = await getSessionOrNull();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const db = getDb();
  const dbUser = await db.query.user.findFirst({
    where: eq(schema.user.id, session.user.id),
  });

  if (!dbUser) {
    redirect("/sign-in");
  }

  return dbUser;
});

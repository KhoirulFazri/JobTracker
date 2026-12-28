import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type {
  ApplicationStatus,
  DocumentCategory,
  PlanTier,
  ScheduleStage,
  WorkMode,
} from "@/lib/domain";

// ============================================================================
// Better Auth Core Tables + SaaS User Settings
// ============================================================================

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  plan: text("plan").$type<PlanTier>().default("free").notNull(),
  emailRemindersEnabled: boolean("email_reminders_enabled")
    .default(true)
    .notNull(),
  reminderHoursBefore: integer("reminder_hours_before").default(24).notNull(),
  ghostedThresholdDays: integer("ghosted_threshold_days").default(30).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
);

// ============================================================================
// Job Tracker SaaS Domain Tables
// ============================================================================

export const documents = pgTable(
  "documents",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    category: text("category").$type<DocumentCategory>().default("cv").notNull(),
    fileName: text("file_name").notNull(),
    blobUrl: text("blob_url").notNull(),
    blobPathname: text("blob_pathname").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("documents_user_id_idx").on(table.userId)]
);

export const applications = pgTable(
  "applications",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    companyName: text("company_name").notNull(),
    position: text("position").notNull(),
    status: text("status").$type<ApplicationStatus>().default("applied").notNull(),
    workMode: text("work_mode").$type<WorkMode>().default("hybrid").notNull(),
    location: text("location"),
    jobUrl: text("job_url"),
    source: text("source"),
    salaryMin: integer("salary_min"),
    salaryMax: integer("salary_max"),
    currency: text("currency").default("IDR").notNull(),
    notes: text("notes"),
    documentId: text("document_id").references(() => documents.id, {
      onDelete: "set null",
    }),
    appliedAt: timestamp("applied_at"),
    lastActivityAt: timestamp("last_activity_at").defaultNow().notNull(),
    ghostedSnoozedUntil: timestamp("ghosted_snoozed_until"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("applications_user_id_idx").on(table.userId),
    index("applications_user_status_idx").on(table.userId, table.status),
  ]
);

export const applicationStatusHistory = pgTable(
  "application_status_history",
  {
    id: text("id").primaryKey(),
    applicationId: text("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    fromStatus: text("from_status").$type<ApplicationStatus>(),
    toStatus: text("to_status").$type<ApplicationStatus>().notNull(),
    note: text("note"),
    changedAt: timestamp("changed_at").defaultNow().notNull(),
  },
  (table) => [
    index("status_history_app_idx").on(table.applicationId),
    index("status_history_user_idx").on(table.userId),
  ]
);

export const applicationSchedules = pgTable(
  "application_schedules",
  {
    id: text("id").primaryKey(),
    applicationId: text("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    stage: text("stage")
      .$type<ScheduleStage>()
      .default("hr_screening")
      .notNull(),
    title: text("title").notNull(),
    scheduledAt: timestamp("scheduled_at").notNull(),
    durationMinutes: integer("duration_minutes").default(60).notNull(),
    locationOrLink: text("location_or_link"),
    notes: text("notes"),
    completed: boolean("completed").default(false).notNull(),
    reminderSentAt: timestamp("reminder_sent_at"),
    lastExecutionId: text("last_execution_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("schedules_app_idx").on(table.applicationId),
    index("schedules_user_scheduled_idx").on(table.userId, table.scheduledAt),
    index("schedules_reminder_idx").on(table.completed, table.scheduledAt),
  ]
);

export const applicationContacts = pgTable(
  "application_contacts",
  {
    id: text("id").primaryKey(),
    applicationId: text("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role"),
    email: text("email"),
    phone: text("phone"),
    linkedinUrl: text("linkedin_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("contacts_app_idx").on(table.applicationId)]
);

// ============================================================================
// Relations
// ============================================================================

export const userRelations = relations(user, ({ many }) => ({
  applications: many(applications),
  documents: many(documents),
  schedules: many(applicationSchedules),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  user: one(user, { fields: [documents.userId], references: [user.id] }),
  applications: many(applications),
}));

export const applicationsRelations = relations(
  applications,
  ({ one, many }) => ({
    user: one(user, { fields: [applications.userId], references: [user.id] }),
    document: one(documents, {
      fields: [applications.documentId],
      references: [documents.id],
    }),
    statusHistory: many(applicationStatusHistory),
    schedules: many(applicationSchedules),
    contacts: many(applicationContacts),
  })
);

export const applicationStatusHistoryRelations = relations(
  applicationStatusHistory,
  ({ one }) => ({
    application: one(applications, {
      fields: [applicationStatusHistory.applicationId],
      references: [applications.id],
    }),
  })
);

export const applicationSchedulesRelations = relations(
  applicationSchedules,
  ({ one }) => ({
    application: one(applications, {
      fields: [applicationSchedules.applicationId],
      references: [applications.id],
    }),
    user: one(user, {
      fields: [applicationSchedules.userId],
      references: [user.id],
    }),
  })
);

export const applicationContactsRelations = relations(
  applicationContacts,
  ({ one }) => ({
    application: one(applications, {
      fields: [applicationContacts.applicationId],
      references: [applications.id],
    }),
  })
);

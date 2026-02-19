import {
  pgTable,
  text,
  timestamp,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/**
 * Document table - root entity for a living doc/spec.
 */
export const document = pgTable(
  "Document",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    roles: text("roles").notNull(),
    createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3 }).notNull(),
  },
  (t) => [
    index("Document_createdAt_idx").on(t.createdAt),
    index("Document_updatedAt_idx").on(t.updatedAt),
  ]
);

/**
 * Version table - immutable snapshot of document content.
 */
export const version = pgTable(
  "Version",
  {
    id: text("id").primaryKey(),
    documentId: text("documentId")
      .notNull()
      .references(() => document.id, { onDelete: "cascade", onUpdate: "cascade" }),
    content: text("content").notNull(),
    author: text("author").notNull(),
    commitMessage: text("commitMessage").notNull(),
    createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    index("Version_documentId_idx").on(t.documentId),
    index("Version_createdAt_idx").on(t.createdAt),
  ]
);

/**
 * ChangeRequest table - pull-request-like proposed change.
 */
export const changeRequest = pgTable(
  "ChangeRequest",
  {
    id: text("id").primaryKey(),
    documentId: text("documentId")
      .notNull()
      .references(() => document.id, { onDelete: "cascade", onUpdate: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    proposedContent: text("proposedContent").notNull(),
    author: text("author").notNull(),
    status: text("status").notNull().default("draft"),
    createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { precision: 3 }).notNull(),
    baseVersionId: text("baseVersionId")
      .notNull()
      .references(() => version.id, { onDelete: "restrict", onUpdate: "cascade" }),
  },
  (t) => [
    index("ChangeRequest_documentId_idx").on(t.documentId),
    index("ChangeRequest_status_idx").on(t.status),
    index("ChangeRequest_createdAt_idx").on(t.createdAt),
  ]
);

/**
 * Review table - approve/reject/comment on a change request.
 */
export const review = pgTable(
  "Review",
  {
    id: text("id").primaryKey(),
    changeRequestId: text("changeRequestId")
      .notNull()
      .references(() => changeRequest.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    reviewer: text("reviewer").notNull(),
    action: text("action").notNull(),
    comment: text("comment"),
    createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    index("Review_changeRequestId_idx").on(t.changeRequestId),
    index("Review_createdAt_idx").on(t.createdAt),
  ]
);

/**
 * AuditLog table - full audit trail.
 */
export const auditLog = pgTable(
  "AuditLog",
  {
    id: text("id").primaryKey(),
    documentId: text("documentId")
      .notNull()
      .references(() => document.id, { onDelete: "cascade", onUpdate: "cascade" }),
    changeRequestId: text("changeRequestId").references(() => changeRequest.id, {
      onDelete: "set null",
      onUpdate: "cascade",
    }),
    action: text("action").notNull(),
    actor: text("actor").notNull(),
    details: text("details").notNull(),
    createdAt: timestamp("createdAt", { precision: 3 }).notNull().defaultNow(),
  },
  (t) => [
    index("AuditLog_documentId_idx").on(t.documentId),
    index("AuditLog_action_idx").on(t.action),
    index("AuditLog_createdAt_idx").on(t.createdAt),
  ]
);

export const documentRelations = relations(document, ({ many }) => ({
  versions: many(version),
  changeRequests: many(changeRequest),
  auditLogs: many(auditLog),
}));

export const versionRelations = relations(version, ({ one, many }) => ({
  document: one(document),
  changeRequests: many(changeRequest),
}));

export const changeRequestRelations = relations(changeRequest, ({ one, many }) => ({
  document: one(document),
  baseVersion: one(version, {
    fields: [changeRequest.baseVersionId],
    references: [version.id],
  }),
  reviews: many(review),
  auditLogs: many(auditLog),
}));

export const reviewRelations = relations(review, ({ one }) => ({
  changeRequest: one(changeRequest),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  document: one(document),
  changeRequest: one(changeRequest),
}));

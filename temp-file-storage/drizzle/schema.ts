import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  /** Storage quota in bytes (default 30GB) */
  storageQuota: bigint("storageQuota", { mode: "number" }).default(32212254720).notNull(),
  /** Current storage usage in bytes */
  storageUsed: bigint("storageUsed", { mode: "number" }).default(0).notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Files table stores metadata for uploaded files
 */
export const files = mysqlTable("files", {
  id: int("id").autoincrement().primaryKey(),
  /** User who uploaded the file */
  userId: int("userId").notNull(),
  /** Original filename */
  filename: varchar("filename", { length: 255 }).notNull(),
  /** File size in bytes */
  fileSize: bigint("fileSize", { mode: "number" }).notNull(),
  /** MIME type */
  mimeType: varchar("mimeType", { length: 127 }),
  /** S3 file key for retrieval */
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  /** Public S3 URL */
  url: text("url").notNull(),
  /** Upload timestamp */
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  /** Expiration timestamp (null means never expires) */
  expiresAt: timestamp("expiresAt"),
  /** Soft delete flag */
  deleted: int("deleted").default(0).notNull(),
});

export type File = typeof files.$inferSelect;
export type InsertFile = typeof files.$inferInsert;

/**
 * Share links table for temporary file sharing
 */
export const shareLinks = mysqlTable("shareLinks", {
  id: int("id").autoincrement().primaryKey(),
  /** Associated file */
  fileId: int("fileId").notNull(),
  /** Unique share token */
  token: varchar("token", { length: 64 }).notNull().unique(),
  /** Link expiration timestamp (null means never expires) */
  expiresAt: timestamp("expiresAt"),
  /** Maximum access count (null means unlimited) */
  maxAccessCount: int("maxAccessCount"),
  /** Current access count */
  accessCount: int("accessCount").default(0).notNull(),
  /** Creation timestamp */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ShareLink = typeof shareLinks.$inferSelect;
export type InsertShareLink = typeof shareLinks.$inferInsert;

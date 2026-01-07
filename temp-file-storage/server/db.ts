import { eq, and, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, files, InsertFile, shareLinks, InsertShareLink } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserStorage(userId: number, sizeDelta: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users)
    .set({ storageUsed: sql`${users.storageUsed} + ${sizeDelta}` })
    .where(eq(users.id, userId));
}

// File operations
export async function createFile(file: InsertFile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(files).values(file);
  return result[0].insertId;
}

export async function getFilesByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(files)
    .where(and(eq(files.userId, userId), eq(files.deleted, 0)))
    .orderBy(sql`${files.uploadedAt} DESC`);
}

export async function getFileById(fileId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(files)
    .where(and(eq(files.id, fileId), eq(files.deleted, 0)))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function deleteFile(fileId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(files)
    .set({ deleted: 1 })
    .where(and(eq(files.id, fileId), eq(files.userId, userId)));
}

export async function getExpiredFiles() {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  return await db.select().from(files)
    .where(and(
      eq(files.deleted, 0),
      lt(files.expiresAt, now)
    ));
}

// Share link operations
export async function createShareLink(link: InsertShareLink) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(shareLinks).values(link);
  return result[0].insertId;
}

export async function getShareLinkByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(shareLinks)
    .where(eq(shareLinks.token, token))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function incrementShareLinkAccess(linkId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(shareLinks)
    .set({ accessCount: sql`${shareLinks.accessCount} + 1` })
    .where(eq(shareLinks.id, linkId));
}

export async function getShareLinksByFileId(fileId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(shareLinks)
    .where(eq(shareLinks.fileId, fileId))
    .orderBy(sql`${shareLinks.createdAt} DESC`);
}

import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { drizzle as drizzleSQLite } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { InsertUser, users, albums, photos, InsertAlbum, InsertPhoto, passwordResetTokens, InsertPasswordResetToken } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | ReturnType<typeof drizzleSQLite> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      // Check if it's SQLite or MySQL
      const isSQLite = process.env.DATABASE_URL.startsWith('file:') || process.env.DATABASE_URL.includes('sqlite');

      if (isSQLite) {
        // SQLite connection
        const dbPath = process.env.DATABASE_URL.replace('file:', '');
        const sqlite = new Database(dbPath);
        _db = drizzleSQLite(sqlite);
      } else {
        // MySQL connection
        _db = drizzle(process.env.DATABASE_URL);
      }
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
    }

    // Always check if this user should be admin based on openId or email
    if (
      user.openId === ENV.ownerOpenId ||
      (user.email && ENV.ownerEmail && user.email === ENV.ownerEmail)
    ) {
      values.role = 'admin';
      updateSet.role = 'admin';
      console.log(
        `[Database] User ${user.email || user.openId} marked as admin`
      );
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

// Gallery/Album queries
export async function getAllAlbums() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(albums).orderBy(desc(albums.createdAt));
}

export async function getAlbumById(albumId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(albums).where(eq(albums.id, albumId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAlbum(data: InsertAlbum) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(albums).values(data);
  return result;
}

export async function deleteAlbum(albumId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Delete all photos in album first
  await db.delete(photos).where(eq(photos.albumId, albumId));
  // Then delete album
  return db.delete(albums).where(eq(albums.id, albumId));
}

export async function getPhotosByAlbumId(albumId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(photos).where(eq(photos.albumId, albumId)).orderBy(desc(photos.uploadedAt));
}

export async function createPhoto(data: InsertPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(photos).values(data);
}

export async function deletePhoto(photoId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(photos).where(eq(photos.id, photoId));
}

export async function getPhotoById(photoId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(photos).where(eq(photos.id, photoId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Password reset token queries
export async function createPasswordResetToken(data: InsertPasswordResetToken) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(passwordResetTokens).values(data);
}

export async function getPasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function deletePasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));
}

export async function deleteExpiredPasswordResetTokens() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(passwordResetTokens).where(desc(passwordResetTokens.expiresAt));
}

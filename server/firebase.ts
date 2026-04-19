// Firebase Admin SDK 初始化模組
import * as admin from "firebase-admin";
import { initializeApp } from "firebase-admin/app";
import { cert } from "firebase-admin/app";

let firebaseApp: any = null;

export async function initializeFirebaseAdmin(): Promise<typeof admin> {
  // Check if already initialized
  if (firebaseApp) {
    return admin;
  }

  // Check if Firebase is already initialized by another app instance
  if (admin.apps && Array.isArray(admin.apps) && admin.apps.length > 0) {
    firebaseApp = admin.apps[0]!;
    return admin;
  }

  try {
    const adminSdkKey = process.env.FIREBASE_ADMIN_SDK_KEY;
    if (!adminSdkKey) {
      throw new Error("FIREBASE_ADMIN_SDK_KEY environment variable is not set");
    }

    let serviceAccount;
    try {
      serviceAccount = JSON.parse(adminSdkKey);
    } catch (parseError) {
      console.error("[Firebase] Failed to parse FIREBASE_ADMIN_SDK_KEY JSON:", parseError);
      throw new Error("Invalid JSON in FIREBASE_ADMIN_SDK_KEY");
    }

    // Validate required fields
    if (!serviceAccount.private_key || !serviceAccount.client_email || !serviceAccount.project_id) {
      throw new Error("Missing required fields in Firebase service account: private_key, client_email, or project_id");
    }

    firebaseApp = initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.project_id,
    });

    console.log("[Firebase] Admin SDK initialized successfully");
    return admin;
  } catch (error) {
    console.error("[Firebase] Failed to initialize Admin SDK:", error instanceof Error ? error.message : error);
    throw error;
  }
}

export function getFirebaseAuth() {
  if (!firebaseApp) {
    throw new Error("Firebase Admin SDK not initialized");
  }
  return admin.auth(firebaseApp);
}

export async function createUserWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<admin.auth.UserRecord> {
  const auth = getFirebaseAuth();
  return auth.createUser({
    email,
    password,
    displayName,
    emailVerified: false,
  });
}

export async function deleteUser(uid: string): Promise<void> {
  const auth = getFirebaseAuth();
  return auth.deleteUser(uid);
}

export async function getUserByEmail(email: string): Promise<admin.auth.UserRecord | null> {
  const auth = getFirebaseAuth();
  try {
    return await auth.getUserByEmail(email);
  } catch (error: any) {
    if (error.code === "auth/user-not-found") {
      return null;
    }
    throw error;
  }
}

export async function setUserClaims(uid: string, customClaims: Record<string, any>): Promise<void> {
  const auth = getFirebaseAuth();
  return auth.setCustomUserClaims(uid, customClaims);
}

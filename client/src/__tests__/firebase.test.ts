import { describe, it, expect } from "vitest";

describe("Firebase Configuration", () => {
  it("should have required Firebase environment variables", () => {
    expect(import.meta.env.VITE_FIREBASE_API_KEY).toBeDefined();
    expect(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN).toBeDefined();
    expect(import.meta.env.VITE_FIREBASE_PROJECT_ID).toBeDefined();
    expect(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET).toBeDefined();
    expect(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID).toBeDefined();
    expect(import.meta.env.VITE_FIREBASE_APP_ID).toBeDefined();
  });

  it("should have valid Firebase API key format", () => {
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    expect(apiKey).toMatch(/^AIza/);
    expect(apiKey.length).toBeGreaterThan(30);
  });

  it("should have valid Firebase project ID", () => {
    const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
    expect(projectId).toBeDefined();
    expect(projectId.length).toBeGreaterThan(0);
  });

  it("should have valid Firebase auth domain", () => {
    const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
    expect(authDomain).toMatch(/\.firebaseapp\.com$/);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

// Mock database functions
vi.mock("../db", () => ({
  getAllAlbums: vi.fn(),
  getAlbumById: vi.fn(),
  createAlbum: vi.fn(),
  deleteAlbum: vi.fn(),
  getPhotosByAlbumId: vi.fn(),
  createPhoto: vi.fn(),
  deletePhoto: vi.fn(),
  getPhotoById: vi.fn(),
}));

// Mock storage functions
vi.mock("../storage", () => ({
  storagePut: vi.fn(),
}));

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Gallery Router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllAlbums", () => {
    it("should return all albums (public)", async () => {
      const { getAllAlbums } = await import("../db");
      const mockAlbums = [
        {
          id: 1,
          title: "Test Album",
          description: "Test Description",
          createdBy: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(getAllAlbums).mockResolvedValue(mockAlbums);

      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.getAllAlbums();

      expect(result).toEqual(mockAlbums);
    });
  });

  describe("createAlbum", () => {
    it("should create album as admin", async () => {
      const { createAlbum } = await import("../db");
      vi.mocked(createAlbum).mockResolvedValue({ insertId: 1 } as any);

      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.createAlbum({
        title: "New Album",
        description: "New Description",
      });

      expect(result.success).toBe(true);
      expect(result.albumId).toBe(1);
    });

    it("should reject non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gallery.createAlbum({
          title: "New Album",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });

    it("should reject empty title", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gallery.createAlbum({
          title: "",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("deleteAlbum", () => {
    it("should delete album as admin", async () => {
      const { deleteAlbum } = await import("../db");
      vi.mocked(deleteAlbum).mockResolvedValue({} as any);

      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.deleteAlbum({ albumId: 1 });

      expect(result.success).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gallery.deleteAlbum({ albumId: 1 });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("getPhotosByAlbum", () => {
    it("should return photos for album (public)", async () => {
      const { getPhotosByAlbumId } = await import("../db");
      const mockPhotos = [
        {
          id: 1,
          albumId: 1,
          title: "Photo 1",
          description: "Test Photo",
          s3Key: "gallery/album-1/photo1.jpg",
          s3Url: "/manus-storage/gallery/album-1/photo1.jpg",
          googleDriveId: null,
          fileSize: 1024,
          mimeType: "image/jpeg",
          uploadedBy: 1,
          uploadedAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(getPhotosByAlbumId).mockResolvedValue(mockPhotos);

      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.getPhotosByAlbum({ albumId: 1 });

      expect(result).toEqual(mockPhotos);
    });
  });

  describe("uploadPhoto", () => {
    it("should upload photo as admin", async () => {
      const { createPhoto } = await import("../db");
      const { storagePut } = await import("../storage");

      vi.mocked(storagePut).mockResolvedValue({
        key: "gallery/album-1/photo.jpg",
        url: "/manus-storage/gallery/album-1/photo.jpg",
      });

      vi.mocked(createPhoto).mockResolvedValue({ insertId: 1 } as any);

      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.uploadPhoto({
        albumId: 1,
        fileName: "test.jpg",
        fileBase64: Buffer.from("fake image data").toString("base64"),
        mimeType: "image/jpeg",
        title: "Test Photo",
      });

      expect(result.success).toBe(true);
      expect(result.photoId).toBe(1);
      expect(result.s3Url).toBe("/manus-storage/gallery/album-1/photo.jpg");
    });

    it("should reject non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gallery.uploadPhoto({
          albumId: 1,
          fileName: "test.jpg",
          fileBase64: "base64data",
        });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });

  describe("deletePhoto", () => {
    it("should delete photo as admin", async () => {
      const { deletePhoto } = await import("../db");
      vi.mocked(deletePhoto).mockResolvedValue({} as any);

      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      const result = await caller.gallery.deletePhoto({ photoId: 1 });

      expect(result.success).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.gallery.deletePhoto({ photoId: 1 });
        expect.fail("Should have thrown error");
      } catch (error: any) {
        expect(error.code).toBe("FORBIDDEN");
      }
    });
  });
});

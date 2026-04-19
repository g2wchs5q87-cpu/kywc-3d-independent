import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  getAllAlbums,
  getAlbumById,
  createAlbum,
  deleteAlbum,
  getPhotosByAlbumId,
  createPhoto,
  deletePhoto,
  getPhotoById,
} from "../db";
import { storagePut } from "../storage";

export const galleryRouter = router({
  // Get all albums (public)
  getAllAlbums: publicProcedure.query(async () => {
    return getAllAlbums();
  }),

  // Get album with photos (public)
  getAlbumWithPhotos: publicProcedure
    .input(z.object({ albumId: z.number() }))
    .query(async ({ input }) => {
      const album = await getAlbumById(input.albumId);
      if (!album) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Album not found",
        });
      }
      const photos = await getPhotosByAlbumId(input.albumId);
      return { album, photos };
    }),

  // Get photos by album (public)
  getPhotosByAlbum: publicProcedure
    .input(z.object({ albumId: z.number() }))
    .query(async ({ input }) => {
      return getPhotosByAlbumId(input.albumId);
    }),

  // Create album (admin only)
  createAlbum: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1, "Album title is required"),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can create albums",
        });
      }

      try {
        const result = await createAlbum({
          title: input.title,
          description: input.description,
          createdBy: ctx.user.id,
        });
        return { success: true, albumId: (result as any).insertId };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create album",
        });
      }
    }),

  // Delete album (admin only)
  deleteAlbum: protectedProcedure
    .input(z.object({ albumId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can delete albums",
        });
      }

      try {
        await deleteAlbum(input.albumId);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete album",
        });
      }
    }),

  // Delete photo (admin only)
  deletePhoto: protectedProcedure
    .input(z.object({ photoId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can delete photos",
        });
      }

      try {
        await deletePhoto(input.photoId);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete photo",
        });
      }
    }),

  // Upload photo with file data (admin only)
  uploadPhoto: protectedProcedure
    .input(
      z.object({
        albumId: z.number(),
        fileName: z.string(),
        fileBase64: z.string(),
        mimeType: z.string().default("image/jpeg"),
        title: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can upload photos",
        });
      }

      try {
        // Convert base64 to buffer
        const buffer = Buffer.from(input.fileBase64, "base64");

        // Upload to S3
        const timestamp = Date.now();
        const uniqueFileName = `${timestamp}-${input.fileName}`;
        const s3Path = `gallery/album-${input.albumId}/${uniqueFileName}`;

        const { key, url } = await storagePut(
          s3Path,
          buffer,
          input.mimeType
        );

        // Save photo metadata to database
        const result = await createPhoto({
          albumId: input.albumId,
          title: input.title || input.fileName,
          description: input.description,
          s3Key: key,
          s3Url: url,
          mimeType: input.mimeType,
          fileSize: buffer.length,
          uploadedBy: ctx.user.id,
        });

        return {
          success: true,
          photoId: (result as any).insertId,
          s3Url: url,
          s3Key: key,
        };
      } catch (error) {
        console.error("[Gallery Upload] Error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to upload photo",
        });
      }
    }),
});

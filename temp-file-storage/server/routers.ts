import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { nanoid } from "nanoid";
import { storagePut, storageDelete } from "./storage";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { cleanupExpiredFiles } from "./cleanup";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  files: router({
    // Get user's storage info
    getStorageInfo: protectedProcedure.query(async ({ ctx }) => {
      const user = await db.getUserById(ctx.user.id);
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      
      return {
        storageUsed: user.storageUsed,
        storageQuota: user.storageQuota,
        usagePercentage: (user.storageUsed / user.storageQuota) * 100,
      };
    }),

    // List user's files
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getFilesByUserId(ctx.user.id);
    }),

    // Upload file metadata (actual file upload happens client-side to S3)
    upload: protectedProcedure
      .input(z.object({
        filename: z.string(),
        fileSize: z.number(),
        mimeType: z.string().optional(),
        fileKey: z.string(),
        url: z.string(),
        expiresInDays: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Validate file size
        if (input.fileSize > MAX_FILE_SIZE) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: `File size exceeds 500MB limit` 
          });
        }

        // Check storage quota
        const user = await db.getUserById(ctx.user.id);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        
        if (user.storageUsed + input.fileSize > user.storageQuota) {
          throw new TRPCError({ 
            code: "BAD_REQUEST", 
            message: "Storage quota exceeded" 
          });
        }

        // Calculate expiration date
        let expiresAt: Date | undefined;
        if (input.expiresInDays) {
          expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + input.expiresInDays);
        }

        // Create file record
        const fileId = await db.createFile({
          userId: ctx.user.id,
          filename: input.filename,
          fileSize: input.fileSize,
          mimeType: input.mimeType,
          fileKey: input.fileKey,
          url: input.url,
          expiresAt,
        });

        // Update user storage
        await db.updateUserStorage(ctx.user.id, input.fileSize);

        return { fileId, success: true };
      }),

    // Delete file
    delete: protectedProcedure
      .input(z.object({ fileId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const file = await db.getFileById(input.fileId);
        
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
        }
        
        if (file.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Delete from S3
        try {
          await storageDelete(file.fileKey);
        } catch (error) {
          console.error("Failed to delete from S3:", error);
          // Continue with database deletion even if S3 deletion fails
        }

        // Mark as deleted in database
        await db.deleteFile(input.fileId, ctx.user.id);

        // Update user storage
        await db.updateUserStorage(ctx.user.id, -file.fileSize);

        return { success: true };
      }),

    // Generate share link
    createShareLink: protectedProcedure
      .input(z.object({
        fileId: z.number(),
        expiresInHours: z.number().optional(),
        maxAccessCount: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const file = await db.getFileById(input.fileId);
        
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
        }
        
        if (file.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        // Generate unique token
        const token = nanoid(32);

        // Calculate expiration
        let expiresAt: Date | undefined;
        if (input.expiresInHours) {
          expiresAt = new Date();
          expiresAt.setHours(expiresAt.getHours() + input.expiresInHours);
        }

        // Create share link
        const linkId = await db.createShareLink({
          fileId: input.fileId,
          token,
          expiresAt,
          maxAccessCount: input.maxAccessCount,
        });

        return { 
          token, 
          linkId,
          shareUrl: `${process.env.VITE_APP_URL || ''}/share/${token}` 
        };
      }),

    // Get share links for a file
    getShareLinks: protectedProcedure
      .input(z.object({ fileId: z.number() }))
      .query(async ({ ctx, input }) => {
        const file = await db.getFileById(input.fileId);
        
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
        }
        
        if (file.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        return await db.getShareLinksByFileId(input.fileId);
      }),
  }),

  share: router({
    // Get file info by share token (public)
    getByToken: publicProcedure
      .input(z.object({ token: z.string() }))
      .query(async ({ input }) => {
        const link = await db.getShareLinkByToken(input.token);
        
        if (!link) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Share link not found" });
        }

        // Check expiration
        if (link.expiresAt && link.expiresAt < new Date()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Share link expired" });
        }

        // Check access count
        if (link.maxAccessCount && link.accessCount >= link.maxAccessCount) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Share link access limit reached" });
        }

        // Get file info
        const file = await db.getFileById(link.fileId);
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
        }

        return {
          filename: file.filename,
          fileSize: file.fileSize,
          mimeType: file.mimeType,
          uploadedAt: file.uploadedAt,
          expiresAt: link.expiresAt,
        };
      }),

    // Download file via share link (public)
    download: publicProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ input }) => {
        const link = await db.getShareLinkByToken(input.token);
        
        if (!link) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Share link not found" });
        }

        // Check expiration
        if (link.expiresAt && link.expiresAt < new Date()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Share link expired" });
        }

        // Check access count
        if (link.maxAccessCount && link.accessCount >= link.maxAccessCount) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Share link access limit reached" });
        }

        // Get file info
        const file = await db.getFileById(link.fileId);
        if (!file) {
          throw new TRPCError({ code: "NOT_FOUND", message: "File not found" });
        }

        // Increment access count
        await db.incrementShareLinkAccess(link.id);

        return {
          url: file.url,
          filename: file.filename,
        };
      }),
  }),

  admin: router({
    // Manual trigger for cleanup (admin only)
    cleanupExpiredFiles: protectedProcedure.mutation(async ({ ctx }) => {
      // Check if user is admin (owner)
      const user = await db.getUserById(ctx.user.id);
      if (!user || user.role !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      
      return await cleanupExpiredFiles();
    }),
  }),
});

export type AppRouter = typeof appRouter;

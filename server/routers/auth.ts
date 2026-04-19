import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import { initializeFirebaseAdmin } from "../firebase";
import {
  createPasswordResetToken,
  getPasswordResetToken,
  deletePasswordResetToken,
} from "../db";
import { randomBytes } from "crypto";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "../_core/cookies";

export const authRouter = router({
  // Get current user
  me: publicProcedure.query((opts) => opts.ctx.user),

  // Logout
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return {
      success: true,
    } as const;
  }),

  // Request password reset (public)
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      try {
        const admin = await initializeFirebaseAdmin();
        const auth = admin.auth();

        // Check if user exists
        const user = await auth.getUserByEmail(input.email).catch(() => null);
        if (!user) {
          // Don't reveal if user exists
          return {
            success: true,
            message: "如果該電郵已註冊，您將收到密碼重置連結",
          };
        }

        // Generate reset token
        const token = randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Save token to database (store Firebase UID as string in userId field)
        await createPasswordResetToken({
          userId: parseInt(user.uid) || 0,
          token,
          expiresAt,
        });

        // TODO: Send reset email (needs email service configuration)
        console.log(
          `[Auth] Password reset token created for ${input.email}: ${token}`
        );

        return {
          success: true,
          message: "如果該電郵已註冊，您將收到密碼重置連結",
        };
      } catch (error: any) {
        console.error("[Auth] Password reset request failed:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "密碼重置請求失敗",
        });
      }
    }),

  // Verify reset token (public)
  verifyResetToken: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      try {
        const resetToken = await getPasswordResetToken(input.token);

        if (!resetToken) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "重置連結無效或已過期",
          });
        }

        // Check if expired
        if (new Date() > resetToken.expiresAt) {
          await deletePasswordResetToken(input.token);
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "重置連結已過期",
          });
        }

        return { valid: true, userId: resetToken.userId };
      } catch (error: any) {
        if (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST") {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "驗證失敗",
        });
      }
    }),

  // Reset password (public)
  resetPassword: publicProcedure
    .input(
      z.object({
        token: z.string(),
        newPassword: z
          .string()
          .min(6, "密碼至少需要6個字符")
          .regex(/[A-Z]/, "密碼必須包含至少一個大寫字母")
          .regex(/[0-9]/, "密碼必須包含至少一個數字"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const resetToken = await getPasswordResetToken(input.token);

        if (!resetToken) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "重置連結無效或已過期",
          });
        }

        // Check if expired
        if (new Date() > resetToken.expiresAt) {
          await deletePasswordResetToken(input.token);
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "重置連結已過期",
          });
        }

        const admin = await initializeFirebaseAdmin();
        const auth = admin.auth();

        // Update password
        await auth.updateUser(String(resetToken.userId), {
          password: input.newPassword,
        });

        // Delete used token
        await deletePasswordResetToken(input.token);

        return { success: true, message: "密碼已成功重置" };
      } catch (error: any) {
        if (error.code === "NOT_FOUND" || error.code === "BAD_REQUEST") {
          throw error;
        }
        console.error("[Auth] Password reset failed:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "密碼重置失敗",
        });
      }
    }),
});

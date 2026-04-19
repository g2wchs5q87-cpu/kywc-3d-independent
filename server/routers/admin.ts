import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  initializeFirebaseAdmin,
  createUserWithEmail,
  deleteUser,
  getUserByEmail,
} from "../firebase";

export const adminRouter = router({
  // Get all students
  getStudents: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "只有班主任可以訪問此功能",
      });
    }

    try {
      const admin = await initializeFirebaseAdmin();
      const auth = admin.auth();

      const listUsersResult = await auth.listUsers(1000);
      if (!listUsersResult || !listUsersResult.users) {
        return [];
      }
      
      const users = listUsersResult.users
        .filter((user) => user.email && user.email.includes("@"))
        .map((user) => ({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || "未設定",
          createdAt: user.metadata?.creationTime || new Date(),
          lastSignIn: user.metadata?.lastSignInTime,
        }));

      return users;
    } catch (error: any) {
      console.error("[Admin] Failed to get students:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "無法獲取學生列表",
      });
    }
  }),

  // Create student account
  createStudent: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        displayName: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有班主任可以建立帳號",
        });
      }

      try {
        const admin = await initializeFirebaseAdmin();
        const auth = admin.auth();

        // Check if email already exists
        const existingUser = await auth
          .getUserByEmail(input.email)
          .catch(() => null);
        if (existingUser) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "該電郵已被使用",
          });
        }

        // Create user
        const userRecord = await auth.createUser({
          email: input.email,
          password: input.password,
          displayName: input.displayName || input.email.split("@")[0],
        });

        console.log(`[Admin] Created student account: ${userRecord.uid}`);

        return {
          success: true,
          uid: userRecord.uid,
          email: userRecord.email,
        };
      } catch (error: any) {
        if (error.code === "BAD_REQUEST") {
          throw error;
        }

        if (error.code === "auth/email-already-exists") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "該電郵已被使用",
          });
        }

        if (error.code === "auth/invalid-password") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "密碼不符合要求",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "帳號建立失敗",
        });
      }
    }),

  // Delete student account
  deleteStudent: protectedProcedure
    .input(z.object({ uid: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有班主任可以刪除帳號",
        });
      }

      try {
        await deleteUser(input.uid);
        console.log(`[Admin] Deleted student account: ${input.uid}`);

        return { success: true };
      } catch (error: any) {
        console.error("[Admin] Failed to delete student:", error);

        if (error.code === "auth/user-not-found") {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "帳號不存在",
          });
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "帳號刪除失敗",
        });
      }
    }),

  // CSV bulk import students
  importStudentsFromCSV: protectedProcedure
    .input(z.object({ csvContent: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "只有班主任可以批量導入帳號",
        });
      }

      try {
        // Parse CSV manually
        const lines = input.csvContent
          .split("\n")
          .filter((line) => line.trim());
        if (lines.length < 2) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "CSV 文件為空或格式不正確",
          });
        }

        // Parse header
        const headers = lines[0]
          .split(",")
          .map((h) => h.trim().toLowerCase());
        const emailIdx = headers.indexOf("email");
        const passwordIdx = headers.indexOf("password");
        const nameIdx = headers.indexOf("displayname");

        if (emailIdx === -1 || passwordIdx === -1) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "CSV 必須包含 email 和 password 列",
          });
        }

        const results = {
          success: 0,
          failed: 0,
          errors: [] as Array<{ row: number; email: string; error: string }>,
        };

        const admin = await initializeFirebaseAdmin();

        // Process each row
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim());
          if (!values || values.length === 0) continue;
          
          const email = values[emailIdx]?.trim();
          const password = values[passwordIdx]?.trim();
          const displayName = nameIdx >= 0 && values[nameIdx] ? values[nameIdx].trim() : "";

          if (!email || !password) {
            results.failed++;
            results.errors.push({
              row: i + 1,
              email: email || "未提供",
              error: "缺少電郵或密碼",
            });
            continue;
          }

          try {
            // Check if user already exists
            const existingUser = await getUserByEmail(email).catch(
              () => null
            );
            if (existingUser) {
              results.failed++;
              results.errors.push({
                row: i + 1,
                email,
                error: "該電郵已被使用",
              });
              continue;
            }

            // Create user
            await createUserWithEmail(email, password, displayName);
            results.success++;
          } catch (error: any) {
            results.failed++;
            results.errors.push({
              row: i + 1,
              email,
              error: error.message || "未知錯誤",
            });
          }
        }

        console.log(
          `[Admin] CSV Import completed: ${results.success} success, ${results.failed} failed`
        );

        return results;
      } catch (error: any) {
        console.error("[Admin] CSV import failed:", error);

        if (error.code === "BAD_REQUEST") {
          throw error;
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error.message || "CSV 導入失敗",
        });
      }
    }),
});

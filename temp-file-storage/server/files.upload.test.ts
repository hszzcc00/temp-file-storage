import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    storageQuota: 5368709120, // 5GB
    storageUsed: 0,
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("files.upload", () => {
  it("should reject files larger than 500MB", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const largeFileSize = 501 * 1024 * 1024; // 501MB

    await expect(
      caller.files.upload({
        filename: "large-file.zip",
        fileSize: largeFileSize,
        mimeType: "application/zip",
        fileKey: "test-key",
        url: "https://example.com/file.zip",
      })
    ).rejects.toThrow("File size exceeds 500MB limit");
  });

  it("should reject upload when storage quota is exceeded", async () => {
    const { ctx } = createAuthContext();
    // Set user storage to near quota
    if (ctx.user) {
      ctx.user.storageUsed = 5368709120 - 1024 * 1024; // 1MB under quota
    }
    const caller = appRouter.createCaller(ctx);

    const fileSize = 2 * 1024 * 1024; // 2MB (exceeds remaining quota)

    await expect(
      caller.files.upload({
        filename: "test-file.pdf",
        fileSize: fileSize,
        mimeType: "application/pdf",
        fileKey: "test-key",
        url: "https://example.com/file.pdf",
      })
    ).rejects.toThrow("Storage quota exceeded");
  });

  it("should accept valid file upload within limits", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const fileSize = 10 * 1024 * 1024; // 10MB

    const result = await caller.files.upload({
      filename: "valid-file.pdf",
      fileSize: fileSize,
      mimeType: "application/pdf",
      fileKey: "user-1-files/test-file.pdf",
      url: "https://example.com/file.pdf",
      expiresInDays: 7,
    });

    expect(result.success).toBe(true);
    expect(result.fileId).toBeDefined();
  });
});

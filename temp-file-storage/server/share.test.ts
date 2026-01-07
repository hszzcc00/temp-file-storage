import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    storageQuota: 5368709120,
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

function createPublicContext(): { ctx: TrpcContext } {
  const ctx: TrpcContext = {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("share links", () => {
  it("should create share link for owned file", async () => {
    const { ctx } = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    // First upload a file
    const uploadResult = await caller.files.upload({
      filename: "test-share.pdf",
      fileSize: 1024 * 1024,
      mimeType: "application/pdf",
      fileKey: "user-1-files/test-share.pdf",
      url: "https://example.com/test-share.pdf",
    });

    // Create share link
    const shareResult = await caller.files.createShareLink({
      fileId: uploadResult.fileId,
      expiresInHours: 24,
      maxAccessCount: 5,
    });

    expect(shareResult.token).toBeDefined();
    expect(shareResult.token.length).toBeGreaterThan(0);
    expect(shareResult.shareUrl).toContain(shareResult.token);
  });

  it("should reject share link creation for non-owned file", async () => {
    const { ctx: ctx1 } = createAuthContext(1);
    const caller1 = appRouter.createCaller(ctx1);

    // User 1 uploads a file
    const uploadResult = await caller1.files.upload({
      filename: "user1-file.pdf",
      fileSize: 1024 * 1024,
      mimeType: "application/pdf",
      fileKey: "user-1-files/user1-file.pdf",
      url: "https://example.com/user1-file.pdf",
    });

    // User 2 tries to create share link for User 1's file
    const { ctx: ctx2 } = createAuthContext(2);
    const caller2 = appRouter.createCaller(ctx2);

    await expect(
      caller2.files.createShareLink({
        fileId: uploadResult.fileId,
        expiresInHours: 24,
      })
    ).rejects.toThrow();
  });

  it("should allow public access to valid share link", async () => {
    const { ctx: authCtx } = createAuthContext(1);
    const authCaller = appRouter.createCaller(authCtx);

    // Upload and create share link
    const uploadResult = await authCaller.files.upload({
      filename: "public-share.pdf",
      fileSize: 1024 * 1024,
      mimeType: "application/pdf",
      fileKey: "user-1-files/public-share.pdf",
      url: "https://example.com/public-share.pdf",
    });

    const shareResult = await authCaller.files.createShareLink({
      fileId: uploadResult.fileId,
      expiresInHours: 24,
    });

    // Public user accesses share link
    const { ctx: publicCtx } = createPublicContext();
    const publicCaller = appRouter.createCaller(publicCtx);

    const fileInfo = await publicCaller.share.getByToken({
      token: shareResult.token,
    });

    expect(fileInfo.filename).toBe("public-share.pdf");
    expect(fileInfo.fileSize).toBe(1024 * 1024);
  });
});

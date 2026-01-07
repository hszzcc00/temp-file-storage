/**
 * File cleanup service for expired files
 * This script should be run periodically (e.g., via cron or scheduled task)
 */

import * as db from "./db";
import { storageDelete } from "./storage";

export async function cleanupExpiredFiles() {
  console.log("[Cleanup] Starting expired files cleanup...");
  
  try {
    const expiredFiles = await db.getExpiredFiles();
    
    if (expiredFiles.length === 0) {
      console.log("[Cleanup] No expired files found");
      return { success: true, deletedCount: 0 };
    }

    console.log(`[Cleanup] Found ${expiredFiles.length} expired files`);
    
    let deletedCount = 0;
    let failedCount = 0;

    for (const file of expiredFiles) {
      try {
        // Delete from S3
        await storageDelete(file.fileKey);
        
        // Mark as deleted in database
        await db.deleteFile(file.id, file.userId);
        
        // Update user storage
        await db.updateUserStorage(file.userId, -file.fileSize);
        
        console.log(`[Cleanup] Deleted file: ${file.filename} (ID: ${file.id})`);
        deletedCount++;
      } catch (error) {
        console.error(`[Cleanup] Failed to delete file ${file.id}:`, error);
        failedCount++;
      }
    }

    console.log(`[Cleanup] Completed: ${deletedCount} deleted, ${failedCount} failed`);
    
    return {
      success: true,
      deletedCount,
      failedCount,
      totalProcessed: expiredFiles.length,
    };
  } catch (error) {
    console.error("[Cleanup] Error during cleanup:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Allow running as standalone script
if (import.meta.url === `file://${process.argv[1]}`) {
  cleanupExpiredFiles()
    .then((result) => {
      console.log("[Cleanup] Result:", result);
      process.exit(result.success ? 0 : 1);
    })
    .catch((error) => {
      console.error("[Cleanup] Fatal error:", error);
      process.exit(1);
    });
}

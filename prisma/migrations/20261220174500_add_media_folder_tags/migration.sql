-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN     "folder" TEXT NOT NULL DEFAULT 'sephelia/gallery',
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateIndex
CREATE INDEX "MediaAsset_folder_deletedAt_idx" ON "MediaAsset"("folder", "deletedAt");

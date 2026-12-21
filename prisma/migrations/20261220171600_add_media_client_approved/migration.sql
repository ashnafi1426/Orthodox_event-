-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN     "clientApproved" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "MediaAsset_type_clientApproved_deletedAt_idx" ON "MediaAsset"("type", "clientApproved", "deletedAt");

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "ServiceTranslation" ADD COLUMN     "inquiryLabel" TEXT;

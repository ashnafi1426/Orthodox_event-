-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN     "analyticsSummary" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "guestListConfig" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "ownerClientId" TEXT;

-- AlterTable
ALTER TABLE "InvitationOrder" ADD COLUMN     "attachedFiles" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "clientAccountId" TEXT,
ADD COLUMN     "eventDate" TIMESTAMP(3),
ADD COLUMN     "internalNotes" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "metadata" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "preferredLocales" "LocaleCode"[];

-- AlterEnum
ALTER TYPE "EmailDeliveryStatus" ADD VALUE 'BOUNCED';

-- AlterTable
ALTER TABLE "EmailDelivery" ADD COLUMN     "bouncedAt" TIMESTAMP(3),
ADD COLUMN     "providerError" TEXT,
ADD COLUMN     "providerMessageId" TEXT;

-- CreateIndex
CREATE INDEX "EmailDelivery_providerMessageId_idx" ON "EmailDelivery"("providerMessageId");

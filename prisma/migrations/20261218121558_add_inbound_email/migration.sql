-- CreateEnum
CREATE TYPE "InboundEmailStatus" AS ENUM ('RECEIVED', 'LINKED', 'UNMATCHED', 'FAILED');

-- CreateTable
CREATE TABLE "InboundEmail" (
    "id" TEXT NOT NULL,
    "providerMessageId" TEXT NOT NULL,
    "fromEmail" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "reference" TEXT,
    "matchedType" TEXT,
    "matchedId" TEXT,
    "status" "InboundEmailStatus" NOT NULL DEFAULT 'RECEIVED',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InboundEmail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InboundEmail_providerMessageId_key" ON "InboundEmail"("providerMessageId");

-- CreateIndex
CREATE INDEX "InboundEmail_reference_idx" ON "InboundEmail"("reference");

-- CreateIndex
CREATE INDEX "InboundEmail_status_createdAt_idx" ON "InboundEmail"("status", "createdAt");

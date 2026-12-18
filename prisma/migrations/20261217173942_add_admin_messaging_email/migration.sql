CREATE TYPE "EmailDeliveryStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED');
CREATE TYPE "AdminMessageChannel" AS ENUM ('IN_APP', 'EMAIL', 'BOTH');
CREATE TYPE "AdminMessageAudience" AS ENUM ('ONE', 'SELECTED', 'ALL', 'INQUIRY');
CREATE TYPE "AdminMessageRecipientType" AS ENUM ('USER', 'INQUIRY');
CREATE TYPE "AdminMessageDeliveryStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'NOT_APPLICABLE');

CREATE TABLE "EmailDelivery" (
    "id" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "html" TEXT NOT NULL,
    "replyTo" TEXT,
    "eventType" TEXT,
    "sourceId" TEXT,
    "status" "EmailDeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leaseUntil" TIMESTAMP(3),
    "lastError" TEXT,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "adminMessageRecipientId" TEXT,

    CONSTRAINT "EmailDelivery_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminMessage" (
    "id" TEXT NOT NULL,
    "senderId" TEXT,
    "senderName" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "channel" "AdminMessageChannel" NOT NULL,
    "audience" "AdminMessageAudience" NOT NULL,
    "isMarketing" BOOLEAN NOT NULL DEFAULT false,
    "recipientCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminMessage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AdminMessageRecipient" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "recipientType" "AdminMessageRecipientType" NOT NULL,
    "recipientId" TEXT,
    "recipientUserId" TEXT,
    "recipientName" TEXT NOT NULL,
    "recipientEmail" TEXT NOT NULL,
    "inAppStatus" "AdminMessageDeliveryStatus" NOT NULL DEFAULT 'NOT_APPLICABLE',
    "emailStatus" "AdminMessageDeliveryStatus" NOT NULL DEFAULT 'NOT_APPLICABLE',
    "notificationId" TEXT,
    "inAppError" TEXT,
    "emailError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminMessageRecipient_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EmailPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "unsubscribeToken" TEXT NOT NULL,
    "marketingOptedOutAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailPreference_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "EmailDelivery_adminMessageRecipientId_key" ON "EmailDelivery"("adminMessageRecipientId");
CREATE INDEX "EmailDelivery_status_nextAttemptAt_idx" ON "EmailDelivery"("status", "nextAttemptAt");
CREATE INDEX "EmailDelivery_eventType_sourceId_idx" ON "EmailDelivery"("eventType", "sourceId");
CREATE INDEX "AdminMessage_senderId_createdAt_idx" ON "AdminMessage"("senderId", "createdAt");
CREATE INDEX "AdminMessage_createdAt_idx" ON "AdminMessage"("createdAt");
CREATE INDEX "AdminMessageRecipient_messageId_idx" ON "AdminMessageRecipient"("messageId");
CREATE INDEX "AdminMessageRecipient_recipientUserId_idx" ON "AdminMessageRecipient"("recipientUserId");
CREATE INDEX "AdminMessageRecipient_recipientType_recipientId_idx" ON "AdminMessageRecipient"("recipientType", "recipientId");
CREATE UNIQUE INDEX "EmailPreference_userId_key" ON "EmailPreference"("userId");
CREATE UNIQUE INDEX "EmailPreference_unsubscribeToken_key" ON "EmailPreference"("unsubscribeToken");

ALTER TABLE "EmailDelivery"
ADD CONSTRAINT "EmailDelivery_adminMessageRecipientId_fkey"
FOREIGN KEY ("adminMessageRecipientId") REFERENCES "AdminMessageRecipient"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AdminMessage"
ADD CONSTRAINT "AdminMessage_senderId_fkey"
FOREIGN KEY ("senderId") REFERENCES "user"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AdminMessageRecipient"
ADD CONSTRAINT "AdminMessageRecipient_messageId_fkey"
FOREIGN KEY ("messageId") REFERENCES "AdminMessage"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AdminMessageRecipient"
ADD CONSTRAINT "AdminMessageRecipient_recipientUserId_fkey"
FOREIGN KEY ("recipientUserId") REFERENCES "user"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "EmailPreference"
ADD CONSTRAINT "EmailPreference_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
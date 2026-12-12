-- Tracking codes for buyer-side inquiries (listing + contact), same MP-XXXXXXXX format as seller submissions.

-- AlterTable
ALTER TABLE "ListingInquiry" ADD COLUMN "reference" TEXT;
ALTER TABLE "ContactInquiry" ADD COLUMN "reference" TEXT;

-- Backfill rows that predate the column with unique MP- codes (dev data).
UPDATE "ListingInquiry"
SET "reference" = 'MP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
WHERE "reference" IS NULL;
UPDATE "ContactInquiry"
SET "reference" = 'MP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))
WHERE "reference" IS NULL;

-- AlterTable
ALTER TABLE "ListingInquiry" ALTER COLUMN "reference" SET NOT NULL;
ALTER TABLE "ContactInquiry" ALTER COLUMN "reference" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ListingInquiry_reference_key" ON "ListingInquiry"("reference");
CREATE UNIQUE INDEX "ContactInquiry_reference_key" ON "ContactInquiry"("reference");

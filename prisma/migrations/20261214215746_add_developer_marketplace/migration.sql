-- AlterTable
ALTER TABLE "ContactInquiry" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "submitterId" TEXT;

-- AlterTable
ALTER TABLE "ListingInquiry" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "SellerSubmission" ADD COLUMN     "ownershipConfirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "ownershipConfirmedAt" TIMESTAMP(3),
ADD COLUMN     "userId" TEXT;

-- CreateTable
CREATE TABLE "DeveloperProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "location" TEXT,
    "website" TEXT,
    "github" TEXT,
    "linkedin" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeveloperProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DeveloperProfile_userId_key" ON "DeveloperProfile"("userId");

-- CreateIndex
CREATE INDEX "ContactInquiry_userId_idx" ON "ContactInquiry"("userId");

-- CreateIndex
CREATE INDEX "Listing_submitterId_idx" ON "Listing"("submitterId");

-- CreateIndex
CREATE INDEX "ListingInquiry_userId_idx" ON "ListingInquiry"("userId");

-- CreateIndex
CREATE INDEX "SellerSubmission_userId_idx" ON "SellerSubmission"("userId");

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_submitterId_fkey" FOREIGN KEY ("submitterId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingInquiry" ADD CONSTRAINT "ListingInquiry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactInquiry" ADD CONSTRAINT "ContactInquiry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SellerSubmission" ADD CONSTRAINT "SellerSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeveloperProfile" ADD CONSTRAINT "DeveloperProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

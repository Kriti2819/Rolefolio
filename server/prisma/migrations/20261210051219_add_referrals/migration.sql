-- CreateTable
CREATE TABLE "Referral" (
    "id" TEXT NOT NULL,
    "contactName" VARCHAR(120) NOT NULL,
    "contact" TEXT,
    "nextFollowUpDate" DATE,
    "applicationId" TEXT NOT NULL,

    CONSTRAINT "Referral_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Referral" ADD CONSTRAINT "Referral_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

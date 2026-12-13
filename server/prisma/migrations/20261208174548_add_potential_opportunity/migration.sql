-- AlterEnum
ALTER TYPE "ApplicationStatus" ADD VALUE 'POTENTIAL_OPPORTUNITY';

-- AlterTable
ALTER TABLE "JobApplication" ALTER COLUMN "jobTitle" DROP NOT NULL;

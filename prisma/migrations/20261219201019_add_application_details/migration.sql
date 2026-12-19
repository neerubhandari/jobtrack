-- CreateEnum
CREATE TYPE "JobType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'TEMPORARY');

-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN     "contactPerson" TEXT,
ADD COLUMN     "jobType" "JobType",
ADD COLUMN     "location" TEXT,
ADD COLUMN     "salary" TEXT;

-- CreateTable
CREATE TABLE "Resume" (
    "applicationId" UUID NOT NULL,
    "fileName" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resume_pkey" PRIMARY KEY ("applicationId")
);

-- AddForeignKey
ALTER TABLE "Resume" ADD CONSTRAINT "Resume_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "JobApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Block access through the Data API, like the other tables.
ALTER TABLE "Resume" ENABLE ROW LEVEL SECURITY;

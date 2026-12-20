-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN     "followUpAt" TIMESTAMPTZ(3),
ADD COLUMN     "jobDescription" TEXT,
ADD COLUMN     "recruiterEmail" TEXT,
ADD COLUMN     "recruiterPhone" TEXT;

-- CreateIndex
CREATE INDEX "JobApplication_userId_followUpAt_idx" ON "JobApplication"("userId", "followUpAt");

-- Match the limits in the validators.
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_followup_text_length" CHECK (
  char_length("jobDescription") <= 20000
  AND char_length("recruiterEmail") <= 200
  AND char_length("recruiterPhone") <= 50
);

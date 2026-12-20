-- CreateEnum
CREATE TYPE "ActivityKind" AS ENUM ('APPLICATION_ADDED', 'APPLICATION_MOVED', 'SKILL_UPDATED', 'TOPIC_UPDATED', 'QUESTION_PRACTICED', 'NOTE_ADDED', 'INTERVIEW_SCHEDULED', 'PATH_ADDED');

-- CreateTable
CREATE TABLE "ActivityEvent" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" "ActivityKind" NOT NULL,
    "entityId" UUID,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActivityEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ActivityEvent_userId_createdAt_idx" ON "ActivityEvent"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ActivityEvent" ADD CONSTRAINT "ActivityEvent_summary_length" CHECK (char_length("summary") <= 300);

-- Block access through the Data API, like the other tables.
ALTER TABLE "ActivityEvent" ENABLE ROW LEVEL SECURITY;

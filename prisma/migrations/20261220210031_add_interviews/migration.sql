-- CreateEnum
CREATE TYPE "InterviewType" AS ENUM ('HR', 'TECHNICAL', 'CODING', 'SYSTEM_DESIGN', 'FINAL');

-- CreateEnum
CREATE TYPE "InterviewStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "InterviewOutcome" AS ENUM ('PENDING', 'PASSED', 'REJECTED', 'WAITING');

-- CreateTable
CREATE TABLE "Interview" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "scheduledAt" TIMESTAMPTZ(3) NOT NULL,
    "type" "InterviewType" NOT NULL DEFAULT 'TECHNICAL',
    "status" "InterviewStatus" NOT NULL DEFAULT 'SCHEDULED',
    "outcome" "InterviewOutcome" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "feedback" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Interview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterviewChecklistItem" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "interviewId" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "InterviewChecklistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterviewSkill" (
    "userId" UUID NOT NULL,
    "interviewId" UUID NOT NULL,
    "skillId" UUID NOT NULL,

    CONSTRAINT "InterviewSkill_pkey" PRIMARY KEY ("interviewId","skillId")
);

-- CreateTable
CREATE TABLE "InterviewTopic" (
    "userId" UUID NOT NULL,
    "interviewId" UUID NOT NULL,
    "topicId" UUID NOT NULL,

    CONSTRAINT "InterviewTopic_pkey" PRIMARY KEY ("interviewId","topicId")
);

-- CreateTable
CREATE TABLE "InterviewQuestion" (
    "userId" UUID NOT NULL,
    "interviewId" UUID NOT NULL,
    "questionId" UUID NOT NULL,

    CONSTRAINT "InterviewQuestion_pkey" PRIMARY KEY ("interviewId","questionId")
);

-- CreateIndex
CREATE INDEX "Interview_userId_scheduledAt_idx" ON "Interview"("userId", "scheduledAt");

-- CreateIndex
CREATE INDEX "Interview_applicationId_idx" ON "Interview"("applicationId");

-- CreateIndex
CREATE UNIQUE INDEX "Interview_id_userId_key" ON "Interview"("id", "userId");

-- CreateIndex
CREATE INDEX "InterviewChecklistItem_interviewId_idx" ON "InterviewChecklistItem"("interviewId");

-- CreateIndex
CREATE INDEX "InterviewChecklistItem_userId_idx" ON "InterviewChecklistItem"("userId");

-- CreateIndex
CREATE INDEX "InterviewSkill_userId_idx" ON "InterviewSkill"("userId");

-- CreateIndex
CREATE INDEX "InterviewSkill_skillId_idx" ON "InterviewSkill"("skillId");

-- CreateIndex
CREATE INDEX "InterviewTopic_userId_idx" ON "InterviewTopic"("userId");

-- CreateIndex
CREATE INDEX "InterviewTopic_topicId_idx" ON "InterviewTopic"("topicId");

-- CreateIndex
CREATE INDEX "InterviewQuestion_userId_idx" ON "InterviewQuestion"("userId");

-- CreateIndex
CREATE INDEX "InterviewQuestion_questionId_idx" ON "InterviewQuestion"("questionId");

-- CreateIndex
CREATE UNIQUE INDEX "JobApplication_id_userId_key" ON "JobApplication"("id", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Question_id_userId_key" ON "Question"("id", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_id_userId_key" ON "Topic"("id", "userId");

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_applicationId_userId_fkey" FOREIGN KEY ("applicationId", "userId") REFERENCES "JobApplication"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewChecklistItem" ADD CONSTRAINT "InterviewChecklistItem_interviewId_userId_fkey" FOREIGN KEY ("interviewId", "userId") REFERENCES "Interview"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewSkill" ADD CONSTRAINT "InterviewSkill_interviewId_userId_fkey" FOREIGN KEY ("interviewId", "userId") REFERENCES "Interview"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewSkill" ADD CONSTRAINT "InterviewSkill_skillId_userId_fkey" FOREIGN KEY ("skillId", "userId") REFERENCES "Skill"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewTopic" ADD CONSTRAINT "InterviewTopic_interviewId_userId_fkey" FOREIGN KEY ("interviewId", "userId") REFERENCES "Interview"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewTopic" ADD CONSTRAINT "InterviewTopic_topicId_userId_fkey" FOREIGN KEY ("topicId", "userId") REFERENCES "Topic"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewQuestion" ADD CONSTRAINT "InterviewQuestion_interviewId_userId_fkey" FOREIGN KEY ("interviewId", "userId") REFERENCES "Interview"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterviewQuestion" ADD CONSTRAINT "InterviewQuestion_questionId_userId_fkey" FOREIGN KEY ("questionId", "userId") REFERENCES "Question"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- Block access through the Data API, like the other tables.
ALTER TABLE "Interview" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InterviewChecklistItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InterviewSkill" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InterviewTopic" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InterviewQuestion" ENABLE ROW LEVEL SECURITY;

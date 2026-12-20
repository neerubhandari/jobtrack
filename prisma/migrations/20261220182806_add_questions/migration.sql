-- CreateEnum
CREATE TYPE "QuestionType" AS ENUM ('TECHNICAL', 'CONCEPTUAL', 'CODING', 'SCENARIO');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "PracticeStatus" AS ENUM ('NOT_PRACTICED', 'PRACTICING', 'CONFIDENT');

-- CreateTable
CREATE TABLE "Question" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "skillId" UUID,
    "topicId" UUID,
    "text" TEXT NOT NULL,
    "type" "QuestionType" NOT NULL DEFAULT 'TECHNICAL',
    "difficulty" "Difficulty" NOT NULL DEFAULT 'MEDIUM',
    "answer" TEXT,
    "reference" TEXT,
    "confidence" INTEGER,
    "status" "PracticeStatus" NOT NULL DEFAULT 'NOT_PRACTICED',
    "reviewLater" BOOLEAN NOT NULL DEFAULT false,
    "lastPracticedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Question_userId_idx" ON "Question"("userId");

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Question" ADD CONSTRAINT "Question_confidence_range" CHECK ("confidence" BETWEEN 1 AND 5);

-- Block access through the Data API, like the other tables.
ALTER TABLE "Question" ENABLE ROW LEVEL SECURITY;

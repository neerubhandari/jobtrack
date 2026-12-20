-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('FRONTEND', 'BACKEND', 'FUNDAMENTALS', 'DATABASES', 'TESTING', 'DEVOPS', 'CLOUD', 'AI', 'SYSTEM_DESIGN');

-- CreateEnum
CREATE TYPE "SkillStatus" AS ENUM ('TO_LEARN', 'LEARNING', 'PRACTICING', 'READY');

-- CreateEnum
CREATE TYPE "SkillLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateTable
CREATE TABLE "Skill" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "category" "SkillCategory" NOT NULL,
    "description" TEXT,
    "status" "SkillStatus" NOT NULL DEFAULT 'TO_LEARN',
    "level" "SkillLevel" NOT NULL DEFAULT 'BEGINNER',
    "confidence" INTEGER,
    "notes" TEXT,
    "lastStudiedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Skill_userId_nameKey_key" ON "Skill"("userId", "nameKey");

-- AddForeignKey
ALTER TABLE "Skill" ADD CONSTRAINT "Skill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Skill" ADD CONSTRAINT "Skill_confidence_range" CHECK ("confidence" BETWEEN 1 AND 5);

-- Block access through the Data API, like the other tables.
ALTER TABLE "Skill" ENABLE ROW LEVEL SECURITY;

-- CreateEnum
CREATE TYPE "PathKind" AS ENUM ('FRONTEND_FULL_STACK', 'AI_ENGINEERING');

-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateTable
CREATE TABLE "CareerPath" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" "PathKind" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerPath_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PathStage" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "pathId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "PathStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PathSkill" (
    "userId" UUID NOT NULL,
    "pathId" UUID NOT NULL,
    "stageId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PathSkill_pkey" PRIMARY KEY ("pathId","skillId")
);

-- CreateTable
CREATE TABLE "SkillPrerequisite" (
    "userId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "prerequisiteId" UUID NOT NULL,

    CONSTRAINT "SkillPrerequisite_pkey" PRIMARY KEY ("skillId","prerequisiteId")
);

-- CreateIndex
CREATE UNIQUE INDEX "CareerPath_userId_kind_key" ON "CareerPath"("userId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "CareerPath_id_userId_key" ON "CareerPath"("id", "userId");

-- CreateIndex
CREATE INDEX "PathStage_pathId_idx" ON "PathStage"("pathId");

-- CreateIndex
CREATE UNIQUE INDEX "PathStage_id_pathId_userId_key" ON "PathStage"("id", "pathId", "userId");

-- CreateIndex
CREATE INDEX "PathSkill_userId_idx" ON "PathSkill"("userId");

-- CreateIndex
CREATE INDEX "SkillPrerequisite_userId_idx" ON "SkillPrerequisite"("userId");

-- AddForeignKey
ALTER TABLE "CareerPath" ADD CONSTRAINT "CareerPath_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PathStage" ADD CONSTRAINT "PathStage_pathId_userId_fkey" FOREIGN KEY ("pathId", "userId") REFERENCES "CareerPath"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PathSkill" ADD CONSTRAINT "PathSkill_stageId_pathId_userId_fkey" FOREIGN KEY ("stageId", "pathId", "userId") REFERENCES "PathStage"("id", "pathId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PathSkill" ADD CONSTRAINT "PathSkill_skillId_userId_fkey" FOREIGN KEY ("skillId", "userId") REFERENCES "Skill"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillPrerequisite" ADD CONSTRAINT "SkillPrerequisite_skillId_userId_fkey" FOREIGN KEY ("skillId", "userId") REFERENCES "Skill"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillPrerequisite" ADD CONSTRAINT "SkillPrerequisite_prerequisiteId_userId_fkey" FOREIGN KEY ("prerequisiteId", "userId") REFERENCES "Skill"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SkillPrerequisite" ADD CONSTRAINT "SkillPrerequisite_not_itself" CHECK ("skillId" <> "prerequisiteId");

-- Block access through the Data API, like the other tables.
ALTER TABLE "CareerPath" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PathStage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PathSkill" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SkillPrerequisite" ENABLE ROW LEVEL SECURITY;

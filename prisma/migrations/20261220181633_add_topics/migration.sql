-- CreateTable
CREATE TABLE "Topic" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "skillId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "description" TEXT,
    "status" "SkillStatus" NOT NULL DEFAULT 'TO_LEARN',
    "confidence" INTEGER,
    "notes" TEXT,
    "exercises" TEXT,
    "lastStudiedAt" TIMESTAMPTZ(3),
    "nextReviewAt" TIMESTAMPTZ(3),
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Topic_userId_idx" ON "Topic"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Topic_skillId_nameKey_key" ON "Topic"("skillId", "nameKey");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_id_userId_key" ON "Skill"("id", "userId");

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_skillId_userId_fkey" FOREIGN KEY ("skillId", "userId") REFERENCES "Skill"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Topic" ADD CONSTRAINT "Topic_confidence_range" CHECK ("confidence" BETWEEN 1 AND 5);

-- Block access through the Data API, like the other tables.
ALTER TABLE "Topic" ENABLE ROW LEVEL SECURITY;

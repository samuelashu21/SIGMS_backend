-- CreateEnum
CREATE TYPE "announcement_target_types" AS ENUM ('SCHOOL_ROLE', 'GRADE', 'SECTION', 'STUDENT', 'GUARDIAN');

-- CreateEnum
CREATE TYPE "announcement_source_types" AS ENUM ('SCHOOL', 'CLASS', 'TEACHER');

-- CreateTable
CREATE TABLE "announcement_targets" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "announcement_id" UUID NOT NULL,
    "source_type" "announcement_source_types" NOT NULL,
    "target_type" "announcement_target_types" NOT NULL,
    "target_id" VARCHAR(100) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcement_targets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "announcement_targets_school_id_source_type_announcement_id_idx" ON "announcement_targets"("school_id", "source_type", "announcement_id");

-- CreateIndex
CREATE INDEX "announcement_targets_school_id_target_type_target_id_idx" ON "announcement_targets"("school_id", "target_type", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "announcement_targets_school_id_announcement_id_source_type__key" ON "announcement_targets"("school_id", "announcement_id", "source_type", "target_type", "target_id");

-- AddForeignKey
ALTER TABLE "announcement_targets" ADD CONSTRAINT "announcement_targets_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

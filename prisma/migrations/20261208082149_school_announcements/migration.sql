-- CreateEnum
CREATE TYPE "announcement_statuses" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "announcement_priorities" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "announcement_audiences" AS ENUM ('WHOLE_SCHOOL', 'STAFF', 'TEACHERS', 'STUDENTS', 'PARENTS');

-- CreateTable
CREATE TABLE "school_announcements" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" TEXT NOT NULL,
    "priority" "announcement_priorities" NOT NULL DEFAULT 'NORMAL',
    "audience" "announcement_audiences" NOT NULL DEFAULT 'WHOLE_SCHOOL',
    "status" "announcement_statuses" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMPTZ(3),
    "expires_at" TIMESTAMPTZ(3),
    "created_by_id" UUID NOT NULL,
    "published_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "school_announcements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "school_announcements_school_id_status_published_at_idx" ON "school_announcements"("school_id", "status", "published_at");

-- CreateIndex
CREATE INDEX "school_announcements_school_id_audience_status_idx" ON "school_announcements"("school_id", "audience", "status");

-- CreateIndex
CREATE INDEX "school_announcements_school_id_expires_at_idx" ON "school_announcements"("school_id", "expires_at");

-- CreateIndex
CREATE INDEX "school_announcements_created_by_id_idx" ON "school_announcements"("created_by_id");

-- CreateIndex
CREATE INDEX "school_announcements_published_by_id_idx" ON "school_announcements"("published_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "school_announcements_id_school_id_key" ON "school_announcements"("id", "school_id");

-- AddForeignKey
ALTER TABLE "school_announcements" ADD CONSTRAINT "school_announcements_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_announcements" ADD CONSTRAINT "school_announcements_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "school_announcements" ADD CONSTRAINT "school_announcements_published_by_id_fkey" FOREIGN KEY ("published_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

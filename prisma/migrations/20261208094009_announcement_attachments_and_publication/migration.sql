-- CreateEnum
CREATE TYPE "announcement_attachment_sources" AS ENUM ('SCHOOL', 'CLASS', 'TEACHER');

-- CreateEnum
CREATE TYPE "announcement_publication_actions" AS ENUM ('SCHEDULED', 'PUBLISHED', 'SCHEDULE_CANCELLED', 'ARCHIVED');

-- AlterEnum
ALTER TYPE "announcement_statuses" ADD VALUE 'SCHEDULED';

-- AlterTable
ALTER TABLE "class_announcements" ADD COLUMN     "archived_at" TIMESTAMPTZ(3),
ADD COLUMN     "archived_by_id" UUID,
ADD COLUMN     "scheduled_at" TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "school_announcements" ADD COLUMN     "archived_at" TIMESTAMPTZ(3),
ADD COLUMN     "archived_by_id" UUID,
ADD COLUMN     "scheduled_at" TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "teacher_announcements" ADD COLUMN     "archived_at" TIMESTAMPTZ(3),
ADD COLUMN     "archived_by_id" UUID,
ADD COLUMN     "published_by_id" UUID,
ADD COLUMN     "scheduled_at" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "announcement_attachments" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "announcement_id" UUID NOT NULL,
    "source_type" "announcement_attachment_sources" NOT NULL,
    "original_name" VARCHAR(255) NOT NULL,
    "stored_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "size" INTEGER NOT NULL,
    "storage_path" TEXT NOT NULL,
    "uploaded_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcement_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "announcement_publication_history" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "announcement_id" UUID NOT NULL,
    "source_type" "announcement_source_types" NOT NULL,
    "action" "announcement_publication_actions" NOT NULL,
    "previous_status" "announcement_statuses",
    "new_status" "announcement_statuses" NOT NULL,
    "performed_by_id" UUID NOT NULL,
    "scheduled_at" TIMESTAMPTZ(3),
    "performed_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "remarks" TEXT,

    CONSTRAINT "announcement_publication_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "announcement_attachments_school_id_announcement_id_source_t_idx" ON "announcement_attachments"("school_id", "announcement_id", "source_type");

-- CreateIndex
CREATE INDEX "announcement_attachments_school_id_uploaded_by_id_idx" ON "announcement_attachments"("school_id", "uploaded_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "announcement_attachments_id_school_id_key" ON "announcement_attachments"("id", "school_id");

-- CreateIndex
CREATE INDEX "announcement_publication_history_school_id_announcement_id__idx" ON "announcement_publication_history"("school_id", "announcement_id", "source_type", "performed_at");

-- CreateIndex
CREATE INDEX "announcement_publication_history_school_id_action_performed_idx" ON "announcement_publication_history"("school_id", "action", "performed_at");

-- CreateIndex
CREATE UNIQUE INDEX "announcement_publication_history_id_school_id_key" ON "announcement_publication_history"("id", "school_id");

-- AddForeignKey
ALTER TABLE "school_announcements" ADD CONSTRAINT "school_announcements_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "class_announcements" ADD CONSTRAINT "class_announcements_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_announcements" ADD CONSTRAINT "teacher_announcements_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_announcements" ADD CONSTRAINT "teacher_announcements_published_by_id_fkey" FOREIGN KEY ("published_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_attachments" ADD CONSTRAINT "announcement_attachments_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_attachments" ADD CONSTRAINT "announcement_attachments_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_publication_history" ADD CONSTRAINT "announcement_publication_history_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "announcement_publication_history" ADD CONSTRAINT "announcement_publication_history_performed_by_id_fkey" FOREIGN KEY ("performed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

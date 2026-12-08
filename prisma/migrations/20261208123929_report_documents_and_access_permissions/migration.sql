-- CreateEnum
CREATE TYPE "report_document_types" AS ENUM ('REPORT_CARD', 'TRANSCRIPT', 'ATTENDANCE_REPORT', 'EXAMINATION_REPORT');

-- AlterTable
ALTER TABLE "guardian_permissions" ADD COLUMN     "can_view_student_documents" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "report_documents" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "report_type" "report_document_types" NOT NULL,
    "report_card_id" UUID,
    "transcript_id" UUID,
    "attendance_report_id" UUID,
    "examination_report_id" UUID,
    "original_name" VARCHAR(255) NOT NULL,
    "stored_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "extension" VARCHAR(15) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "storage_path" VARCHAR(1000) NOT NULL,
    "uploaded_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "report_documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "report_documents_school_type_idx" ON "report_documents"("school_id", "report_type");

-- CreateIndex
CREATE INDEX "report_documents_report_card_idx" ON "report_documents"("school_id", "report_card_id");

-- CreateIndex
CREATE INDEX "report_documents_transcript_idx" ON "report_documents"("school_id", "transcript_id");

-- CreateIndex
CREATE INDEX "report_documents_attendance_idx" ON "report_documents"("school_id", "attendance_report_id");

-- CreateIndex
CREATE INDEX "report_documents_examination_idx" ON "report_documents"("school_id", "examination_report_id");

-- CreateIndex
CREATE UNIQUE INDEX "report_documents_id_school_key" ON "report_documents"("id", "school_id");

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_report_card_id_school_id_fkey" FOREIGN KEY ("report_card_id", "school_id") REFERENCES "report_cards"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_transcript_id_school_id_fkey" FOREIGN KEY ("transcript_id", "school_id") REFERENCES "student_academic_transcripts"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_attendance_report_id_school_id_fkey" FOREIGN KEY ("attendance_report_id", "school_id") REFERENCES "attendance_reports"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_examination_report_id_school_id_fkey" FOREIGN KEY ("examination_report_id", "school_id") REFERENCES "examination_reports"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_documents" ADD CONSTRAINT "report_documents_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

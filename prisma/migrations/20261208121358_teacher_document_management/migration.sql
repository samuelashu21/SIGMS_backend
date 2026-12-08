-- CreateEnum
CREATE TYPE "student_document_types" AS ENUM ('BIRTH_CERTIFICATE', 'IDENTIFICATION', 'PREVIOUS_SCHOOL_RECORD', 'TRANSFER_CERTIFICATE', 'ACADEMIC_DOCUMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "student_document_statuses" AS ENUM ('ACTIVE', 'ARCHIVED', 'DELETED');

-- CreateEnum
CREATE TYPE "teacher_document_types" AS ENUM ('ACADEMIC_CERTIFICATE', 'PROFESSIONAL_CERTIFICATE', 'CURRICULUM_VITAE', 'EMPLOYMENT_DOCUMENT', 'TRAINING_CERTIFICATE', 'PROFESSIONAL_LICENSE', 'OTHER');

-- CreateEnum
CREATE TYPE "teacher_document_statuses" AS ENUM ('ACTIVE', 'ARCHIVED', 'DELETED');

-- CreateTable
CREATE TABLE "student_documents" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "student_id" UUID NOT NULL,
    "document_type" "student_document_types" NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" VARCHAR(1000),
    "original_name" VARCHAR(255) NOT NULL,
    "stored_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "extension" VARCHAR(15) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "storage_path" VARCHAR(1000) NOT NULL,
    "status" "student_document_statuses" NOT NULL DEFAULT 'ACTIVE',
    "uploaded_by_id" UUID NOT NULL,
    "archived_at" TIMESTAMPTZ(3),
    "archived_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "student_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "teacher_documents" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "teacher_id" UUID NOT NULL,
    "document_type" "teacher_document_types" NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" VARCHAR(1000),
    "original_name" VARCHAR(255) NOT NULL,
    "stored_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(150) NOT NULL,
    "extension" VARCHAR(15) NOT NULL,
    "file_size" INTEGER NOT NULL,
    "storage_path" VARCHAR(1000) NOT NULL,
    "status" "teacher_document_statuses" NOT NULL DEFAULT 'ACTIVE',
    "uploaded_by_id" UUID NOT NULL,
    "archived_at" TIMESTAMPTZ(3),
    "archived_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "teacher_documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_documents_school_student_status_idx" ON "student_documents"("school_id", "student_id", "status");

-- CreateIndex
CREATE INDEX "student_documents_school_type_idx" ON "student_documents"("school_id", "document_type");

-- CreateIndex
CREATE INDEX "student_documents_uploaded_by_idx" ON "student_documents"("uploaded_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "student_documents_id_school_key" ON "student_documents"("id", "school_id");

-- CreateIndex
CREATE INDEX "teacher_documents_school_teacher_status_idx" ON "teacher_documents"("school_id", "teacher_id", "status");

-- CreateIndex
CREATE INDEX "teacher_documents_school_type_idx" ON "teacher_documents"("school_id", "document_type");

-- CreateIndex
CREATE INDEX "teacher_documents_uploaded_by_idx" ON "teacher_documents"("uploaded_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "teacher_documents_id_school_key" ON "teacher_documents"("id", "school_id");

-- AddForeignKey
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_student_id_school_id_fkey" FOREIGN KEY ("student_id", "school_id") REFERENCES "students"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_documents" ADD CONSTRAINT "teacher_documents_school_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_documents" ADD CONSTRAINT "teacher_documents_teacher_id_school_id_fkey" FOREIGN KEY ("teacher_id", "school_id") REFERENCES "teacher_profiles"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_documents" ADD CONSTRAINT "teacher_documents_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_documents" ADD CONSTRAINT "teacher_documents_archived_by_id_fkey" FOREIGN KEY ("archived_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

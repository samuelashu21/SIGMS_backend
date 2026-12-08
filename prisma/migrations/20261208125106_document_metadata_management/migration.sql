-- AlterTable
ALTER TABLE "admission_documents" ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "report_documents" ADD COLUMN     "description" VARCHAR(1000),
ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "title" VARCHAR(200),
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "student_documents" ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "teacher_documents" ADD COLUMN     "metadata" JSONB,
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

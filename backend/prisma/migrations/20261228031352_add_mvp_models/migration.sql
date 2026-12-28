-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('PENDING', 'UNDER_REVIEW', 'COUNSELOR_ASSIGNED', 'WAITING_LIST', 'JOINED', 'CLOSED');

-- CreateEnum
CREATE TYPE "CounselingType" AS ENUM ('PHONE', 'VIDEO', 'IN_PERSON');

-- CreateEnum
CREATE TYPE "CounselingStatus" AS ENUM ('REQUESTED', 'APPROVED', 'SCHEDULED', 'COMPLETED', 'REJECTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "StudentProfile" ADD COLUMN     "boardOfStudy" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "parentName" TEXT,
ADD COLUMN     "parentPhone" TEXT,
ADD COLUMN     "percentage" TEXT,
ADD COLUMN     "preferredCity" TEXT,
ADD COLUMN     "preferredStream" TEXT,
ALTER COLUMN "state" SET DEFAULT 'Tamil Nadu';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "email" TEXT,
ADD COLUMN     "fullName" TEXT;

-- CreateTable
CREATE TABLE "College" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT,
    "slug" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Tamil Nadu',
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "accreditation" TEXT,
    "establishedYear" INTEGER,
    "feesRange" TEXT,
    "website" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "description" TEXT,
    "highlights" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "admissionCriteria" TEXT,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "College_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "stream" TEXT NOT NULL,
    "level" TEXT NOT NULL DEFAULT 'UG',
    "duration" TEXT NOT NULL,
    "eligibility" TEXT,
    "feesRange" TEXT,
    "description" TEXT,
    "careerOptions" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollegeCourse" (
    "id" TEXT NOT NULL,
    "collegeId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "intake" INTEGER,
    "annualFee" TEXT,
    "eligibilityNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollegeCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquiry" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "collegeId" TEXT,
    "courseId" TEXT,
    "preferredCollegeText" TEXT,
    "preferredCourseText" TEXT,
    "message" TEXT,
    "status" "InquiryStatus" NOT NULL DEFAULT 'PENDING',
    "assignedCounselor" TEXT,
    "adminResponse" TEXT,
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CounselingSession" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "counselingType" "CounselingType" NOT NULL DEFAULT 'PHONE',
    "preferredDate" TIMESTAMP(3),
    "scheduledAt" TIMESTAMP(3),
    "counselorName" TEXT,
    "meetingLink" TEXT,
    "location" TEXT,
    "studentNotes" TEXT,
    "adminNotes" TEXT,
    "status" "CounselingStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CounselingSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "College_slug_key" ON "College"("slug");

-- CreateIndex
CREATE INDEX "College_city_idx" ON "College"("city");

-- CreateIndex
CREATE INDEX "College_category_idx" ON "College"("category");

-- CreateIndex
CREATE INDEX "College_isActive_isFeatured_idx" ON "College"("isActive", "isFeatured");

-- CreateIndex
CREATE UNIQUE INDEX "Course_code_key" ON "Course"("code");

-- CreateIndex
CREATE INDEX "Course_stream_idx" ON "Course"("stream");

-- CreateIndex
CREATE INDEX "Course_level_idx" ON "Course"("level");

-- CreateIndex
CREATE INDEX "Course_isActive_idx" ON "Course"("isActive");

-- CreateIndex
CREATE INDEX "CollegeCourse_collegeId_idx" ON "CollegeCourse"("collegeId");

-- CreateIndex
CREATE INDEX "CollegeCourse_courseId_idx" ON "CollegeCourse"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "CollegeCourse_collegeId_courseId_key" ON "CollegeCourse"("collegeId", "courseId");

-- CreateIndex
CREATE UNIQUE INDEX "Inquiry_referenceCode_key" ON "Inquiry"("referenceCode");

-- CreateIndex
CREATE INDEX "Inquiry_studentId_createdAt_idx" ON "Inquiry"("studentId", "createdAt");

-- CreateIndex
CREATE INDEX "Inquiry_status_idx" ON "Inquiry"("status");

-- CreateIndex
CREATE INDEX "Inquiry_collegeId_idx" ON "Inquiry"("collegeId");

-- CreateIndex
CREATE INDEX "Inquiry_courseId_idx" ON "Inquiry"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "CounselingSession_referenceCode_key" ON "CounselingSession"("referenceCode");

-- CreateIndex
CREATE INDEX "CounselingSession_studentId_createdAt_idx" ON "CounselingSession"("studentId", "createdAt");

-- CreateIndex
CREATE INDEX "CounselingSession_status_idx" ON "CounselingSession"("status");

-- CreateIndex
CREATE INDEX "CounselingSession_scheduledAt_idx" ON "CounselingSession"("scheduledAt");

-- CreateIndex
CREATE INDEX "StudentProfile_city_idx" ON "StudentProfile"("city");

-- CreateIndex
CREATE INDEX "User_role_isActive_idx" ON "User"("role", "isActive");

-- AddForeignKey
ALTER TABLE "CollegeCourse" ADD CONSTRAINT "CollegeCourse_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollegeCourse" ADD CONSTRAINT "CollegeCourse_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_collegeId_fkey" FOREIGN KEY ("collegeId") REFERENCES "College"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquiry" ADD CONSTRAINT "Inquiry_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CounselingSession" ADD CONSTRAINT "CounselingSession_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

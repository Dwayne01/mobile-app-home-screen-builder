-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('VIEWER', 'EDITOR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'VIEWER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HomeScreen" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Default Home Screen',
    "publishedRevisionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HomeScreenRevision" (
    "id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "homeScreenId" TEXT NOT NULL,
    "config" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HomeScreenRevision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "HomeScreen_publishedRevisionId_key" ON "HomeScreen"("publishedRevisionId");

-- CreateIndex
CREATE INDEX "HomeScreenRevision_homeScreenId_idx" ON "HomeScreenRevision"("homeScreenId");

-- CreateIndex
CREATE UNIQUE INDEX "HomeScreenRevision_homeScreenId_version_key" ON "HomeScreenRevision"("homeScreenId", "version");

-- AddForeignKey
ALTER TABLE "HomeScreen" ADD CONSTRAINT "HomeScreen_publishedRevisionId_fkey" FOREIGN KEY ("publishedRevisionId") REFERENCES "HomeScreenRevision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HomeScreenRevision" ADD CONSTRAINT "HomeScreenRevision_homeScreenId_fkey" FOREIGN KEY ("homeScreenId") REFERENCES "HomeScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

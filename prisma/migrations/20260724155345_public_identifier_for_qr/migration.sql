/*
  Warnings:

  - A unique constraint covering the columns `[publicIdentifier]` on the table `Users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Users" ADD COLUMN     "publicIdentifier" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Users_publicIdentifier_key" ON "Users"("publicIdentifier");

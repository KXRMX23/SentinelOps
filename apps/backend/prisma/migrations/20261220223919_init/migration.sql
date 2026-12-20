/*
  Warnings:

  - The `status` column on the `RecoveryAction` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "RecoveryActionStatus" AS ENUM ('PENDING', 'AWAITING_APPROVAL', 'APPROVED', 'REJECTED', 'EXECUTING', 'SUCCEEDED', 'FAILED', 'CANCELLED');

-- AlterTable
ALTER TABLE "RecoveryAction" DROP COLUMN "status",
ADD COLUMN     "status" "RecoveryActionStatus" NOT NULL DEFAULT 'PENDING';

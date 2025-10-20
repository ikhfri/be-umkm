/*
  Warnings:

  - Added the required column `category` to the `Umkm` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Category" AS ENUM ('FOOD_BEVERAGE', 'FASHION', 'CRAFT', 'ELECTRONICS', 'BEAUTY_HEALTH', 'AGRICULTURE', 'SERVICE', 'EDUCATION', 'AUTOMOTIVE', 'FURNITURE', 'OTHER');

-- AlterTable
ALTER TABLE "Umkm" ADD COLUMN     "category" "Category" NOT NULL;

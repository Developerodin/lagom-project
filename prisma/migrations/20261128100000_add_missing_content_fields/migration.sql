-- AlterTable
ALTER TABLE `ClientWork` ADD COLUMN `whatWeDid` TEXT NULL;

-- AlterTable
ALTER TABLE `Testimonial` ADD COLUMN `bgImageUrl` VARCHAR(191) NOT NULL DEFAULT '';
ALTER TABLE `Testimonial` ADD COLUMN `bgImageAlt` VARCHAR(191) NOT NULL DEFAULT '';

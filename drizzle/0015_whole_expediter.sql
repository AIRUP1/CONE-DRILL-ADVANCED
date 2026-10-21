CREATE TABLE `promo_code_redemptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`codeId` int NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`planGranted` enum('free','pro','elite') NOT NULL,
	`accessExpiresAt` bigint,
	`redeemedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `promo_code_redemptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promo_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(64) NOT NULL,
	`plan` enum('free','pro','elite') NOT NULL,
	`usedCount` int NOT NULL DEFAULT 0,
	`maxUses` int,
	`expiresAt` bigint,
	`durationDays` int,
	`isAdminBypass` enum('yes','no') NOT NULL DEFAULT 'no',
	`description` text,
	`createdBy` varchar(64),
	`isActive` enum('yes','no') NOT NULL DEFAULT 'yes',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `promo_codes_id` PRIMARY KEY(`id`),
	CONSTRAINT `promo_codes_code_unique` UNIQUE(`code`)
);

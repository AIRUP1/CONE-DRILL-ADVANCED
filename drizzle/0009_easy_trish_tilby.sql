CREATE TABLE `hydration_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`amountOz` int NOT NULL,
	`note` varchar(255),
	`loggedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `hydration_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hydration_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`dailyGoalOz` int NOT NULL DEFAULT 64,
	`weightLbs` int NOT NULL DEFAULT 150,
	`activityLevel` enum('sedentary','moderate','active','athlete') NOT NULL DEFAULT 'moderate',
	`reminderIntervalMin` int NOT NULL DEFAULT 30,
	`notificationsEnabled` enum('yes','no') NOT NULL DEFAULT 'no',
	`unit` enum('oz','ml') NOT NULL DEFAULT 'oz',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `hydration_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `hydration_settings_userOpenId_unique` UNIQUE(`userOpenId`)
);

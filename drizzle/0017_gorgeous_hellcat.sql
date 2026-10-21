CREATE TABLE `exercises` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`category` varchar(64) NOT NULL,
	`muscleGroups` text NOT NULL,
	`equipment` text NOT NULL,
	`instructions` text NOT NULL,
	`videoUrl` text,
	`difficulty` enum('beginner','intermediate','advanced','elite') NOT NULL DEFAULT 'intermediate',
	`isPublic` enum('yes','no') NOT NULL DEFAULT 'yes',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `exercises_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`durationWeeks` int NOT NULL DEFAULT 4,
	`sport` varchar(64),
	`level` enum('beginner','intermediate','advanced','elite') NOT NULL DEFAULT 'intermediate',
	`weeksJson` text NOT NULL DEFAULT ('[]'),
	`isPublic` enum('yes','no') NOT NULL DEFAULT 'yes',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `programs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `saved_programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`programId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `saved_programs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workout_likes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`workoutId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workout_likes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`sport` varchar(64),
	`durationMinutes` int,
	`difficulty` enum('beginner','intermediate','advanced','elite') NOT NULL DEFAULT 'intermediate',
	`exercisesJson` text NOT NULL DEFAULT ('[]'),
	`isPublic` enum('yes','no') NOT NULL DEFAULT 'yes',
	`likeCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workouts_id` PRIMARY KEY(`id`)
);

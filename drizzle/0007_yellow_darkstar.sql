CREATE TABLE `course_progress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`courseId` int NOT NULL,
	`status` enum('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
	`positionSeconds` int NOT NULL DEFAULT 0,
	`lastPage` int NOT NULL DEFAULT 0,
	`progressPercent` int NOT NULL DEFAULT 0,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `course_progress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`authorOpenId` varchar(64),
	`title` varchar(255) NOT NULL,
	`description` text,
	`content` text,
	`mediaType` enum('video','audio','book') NOT NULL DEFAULT 'video',
	`instructorName` varchar(128),
	`instructorTitle` varchar(128),
	`thumbnailUrl` text,
	`mediaUrl` text,
	`s3Key` varchar(512),
	`durationSeconds` int,
	`pageCount` int,
	`sport` varchar(64),
	`level` enum('beginner','intermediate','advanced','elite') NOT NULL DEFAULT 'beginner',
	`category` varchar(64) NOT NULL DEFAULT 'general',
	`tags` text,
	`isFeatured` int NOT NULL DEFAULT 0,
	`isPublic` int NOT NULL DEFAULT 1,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `courses_id` PRIMARY KEY(`id`)
);

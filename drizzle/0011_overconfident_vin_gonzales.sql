CREATE TABLE `video_analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64),
	`sourceType` enum('link','upload') NOT NULL,
	`videoUrl` text,
	`videoS3Key` varchar(512),
	`videoS3Url` text,
	`fileName` varchar(255),
	`title` varchar(255),
	`sport` varchar(64),
	`drillPattern` varchar(128),
	`movementScore` int,
	`analysisJson` text,
	`status` enum('pending','processing','complete','failed') NOT NULL DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_analyses_id` PRIMARY KEY(`id`)
);

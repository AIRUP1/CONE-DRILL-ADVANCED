CREATE TABLE `social_video_links` (
	`id` int AUTO_INCREMENT NOT NULL,
	`saverOpenId` varchar(64),
	`title` varchar(255) NOT NULL,
	`url` text NOT NULL,
	`platform` varchar(32) NOT NULL DEFAULT 'unknown',
	`platformVideoId` varchar(256),
	`embedUrl` text,
	`thumbnailUrl` text,
	`sport` varchar(64),
	`drillName` varchar(128),
	`notes` text,
	`trainerName` varchar(128),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `social_video_links_id` PRIMARY KEY(`id`)
);

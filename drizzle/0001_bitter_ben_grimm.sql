CREATE TABLE `video_uploads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uploaderOpenId` varchar(64),
	`title` varchar(255) NOT NULL,
	`s3Key` varchar(512) NOT NULL,
	`videoUrl` text NOT NULL,
	`thumbnailKey` varchar(512),
	`thumbnailUrl` text,
	`sport` varchar(64),
	`drillName` varchar(128),
	`notes` text,
	`durationSeconds` int,
	`fileSizeBytes` bigint,
	`mimeType` varchar(64),
	`status` enum('uploading','ready','error') NOT NULL DEFAULT 'uploading',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `video_uploads_id` PRIMARY KEY(`id`)
);

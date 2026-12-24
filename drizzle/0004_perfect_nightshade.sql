CREATE TABLE `editSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`analysisId` int,
	`mediaAssetId` int,
	`trimStartMs` int NOT NULL DEFAULT 0,
	`trimEndMs` int,
	`playbackSpeed` float NOT NULL DEFAULT 1,
	`overlayType` enum('none','yolo','mediapipe','both') NOT NULL DEFAULT 'both',
	`annotations` json,
	`exportResolution` enum('720p','1080p','4k') NOT NULL DEFAULT '1080p',
	`exportUrl` varchar(1024),
	`exportStatus` enum('pending','processing','ready','failed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `editSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `mediaAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`analysisId` int,
	`type` enum('video','photo') NOT NULL,
	`resolution` enum('720p','1080p','4k') NOT NULL DEFAULT '1080p',
	`width` int,
	`height` int,
	`fps` float,
	`durationMs` int,
	`fileSizeBytes` int,
	`mimeType` varchar(64),
	`s3Key` varchar(512) NOT NULL,
	`s3Url` varchar(1024) NOT NULL,
	`thumbnailUrl` varchar(1024),
	`status` enum('uploading','ready','processing','error') NOT NULL DEFAULT 'uploading',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `mediaAssets_id` PRIMARY KEY(`id`)
);

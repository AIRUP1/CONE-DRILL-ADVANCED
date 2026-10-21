CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recipientOpenId` varchar(64),
	`senderOpenId` varchar(64),
	`type` enum('drill_reminder','training_alert','team_announcement','video_ready','document_shared','achievement','system') NOT NULL DEFAULT 'system',
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`linkUrl` varchar(512),
	`linkLabel` varchar(128),
	`isRead` int NOT NULL DEFAULT 0,
	`isBroadcast` int NOT NULL DEFAULT 0,
	`scheduledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);

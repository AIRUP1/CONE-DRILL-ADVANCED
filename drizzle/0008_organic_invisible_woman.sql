CREATE TABLE `injury_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`bodyPart` varchar(64) NOT NULL,
	`injuryType` varchar(255) NOT NULL,
	`severity` enum('mild','moderate','severe') NOT NULL DEFAULT 'mild',
	`status` enum('active','recovering','resolved') NOT NULL DEFAULT 'active',
	`injuryDate` timestamp NOT NULL,
	`resolvedDate` timestamp,
	`notes` text,
	`protocolId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `injury_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `injury_protocols` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`bodyPart` varchar(64) NOT NULL,
	`riskLevel` enum('low','moderate','high','critical') NOT NULL DEFAULT 'moderate',
	`phase` enum('prevention','prehab','rehab','return_to_play') NOT NULL DEFAULT 'prevention',
	`sport` varchar(64) DEFAULT 'All Sports',
	`exercises` text NOT NULL,
	`drillSafetyTips` text,
	`warningSigns` text,
	`durationMinutes` int,
	`frequency` varchar(64),
	`equipment` varchar(255),
	`authorOpenId` varchar(64),
	`isPublic` int NOT NULL DEFAULT 1,
	`sortOrder` int NOT NULL DEFAULT 99,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `injury_protocols_id` PRIMARY KEY(`id`)
);

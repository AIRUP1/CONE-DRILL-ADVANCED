CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sport` enum('running','catching','cone_drills') NOT NULL,
	`movementType` varchar(128) NOT NULL,
	`videoKey` varchar(512),
	`videoUrl` varchar(1024),
	`status` enum('pending','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `analysisResults` (
	`id` int AUTO_INCREMENT NOT NULL,
	`analysisId` int NOT NULL,
	`formScore` float,
	`overallGrade` varchar(4),
	`phaseBreakdown` json,
	`jointAngles` json,
	`muscleActivation` json,
	`coachingTips` json,
	`keyMetrics` json,
	`summary` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analysisResults_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `coneDrillSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`drillType` varchar(128) NOT NULL,
	`completionTime` float NOT NULL,
	`splitTimes` json,
	`agilityScore` float,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `coneDrillSessions_id` PRIMARY KEY(`id`)
);

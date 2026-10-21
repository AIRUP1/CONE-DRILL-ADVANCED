CREATE TABLE `performance_tests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64),
	`testType` enum('forty_yard_dash','shuttle_5_10_5','short_shuttle','vertical_jump','broad_jump') NOT NULL,
	`primaryValue` int NOT NULL,
	`split1Ms` int,
	`split2Ms` int,
	`reactionTimeMs` int,
	`position` varchar(32),
	`unit` enum('inches','cm','ms') NOT NULL DEFAULT 'ms',
	`notes` text,
	`isPR` enum('yes','no') NOT NULL DEFAULT 'no',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `performance_tests_id` PRIMARY KEY(`id`)
);

CREATE TABLE `user_subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`stripeCustomerId` varchar(64),
	`stripeSubscriptionId` varchar(64),
	`stripePriceId` varchar(64),
	`plan` enum('free','coach_pro','elite') NOT NULL DEFAULT 'free',
	`interval` enum('monthly','annual') DEFAULT 'monthly',
	`status` enum('trialing','active','past_due','canceled','incomplete','incomplete_expired','unpaid') DEFAULT 'trialing',
	`trialEndsAt` bigint,
	`currentPeriodEnd` bigint,
	`hasUsedTrial` enum('yes','no') NOT NULL DEFAULT 'no',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `user_subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_subscriptions_userOpenId_unique` UNIQUE(`userOpenId`)
);

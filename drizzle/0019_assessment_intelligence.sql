ALTER TABLE `progression_assessments`
  ADD COLUMN `ageBand` varchar(16),
  ADD COLUMN `benchmarkGender` varchar(16);

CREATE TABLE IF NOT EXISTS `athlete_profiles` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userOpenId` varchar(64) NOT NULL,
  `preferredSport` varchar(64) NOT NULL DEFAULT 'Football',
  `ageBand` varchar(16) NOT NULL DEFAULT '18-22',
  `benchmarkGender` varchar(16) NOT NULL DEFAULT 'male',
  `teamShareOptIn` int NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `athlete_profiles_id` PRIMARY KEY(`id`),
  CONSTRAINT `athlete_profiles_user_open_id_unique` UNIQUE(`userOpenId`)
);

CREATE TABLE IF NOT EXISTS `assessment_teams` (
  `id` int AUTO_INCREMENT NOT NULL,
  `ownerOpenId` varchar(64) NOT NULL,
  `name` varchar(128) NOT NULL,
  `sport` varchar(64) NOT NULL,
  `inviteCode` varchar(16) NOT NULL,
  `description` varchar(255),
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `assessment_teams_id` PRIMARY KEY(`id`),
  CONSTRAINT `assessment_teams_invite_code_unique` UNIQUE(`inviteCode`)
);

CREATE TABLE IF NOT EXISTS `assessment_team_members` (
  `id` int AUTO_INCREMENT NOT NULL,
  `teamId` int NOT NULL,
  `userOpenId` varchar(64) NOT NULL,
  `role` enum('coach','athlete') NOT NULL DEFAULT 'athlete',
  `joinedAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `assessment_team_members_id` PRIMARY KEY(`id`),
  CONSTRAINT `assessment_team_member_unique` UNIQUE(`teamId`, `userOpenId`)
);

CREATE TABLE IF NOT EXISTS `assessment_reminder_settings` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userOpenId` varchar(64) NOT NULL,
  `sport` varchar(64) NOT NULL DEFAULT 'Football',
  `intervalWeeks` int NOT NULL DEFAULT 4,
  `enabled` int NOT NULL DEFAULT 0,
  `progressNotifications` int NOT NULL DEFAULT 1,
  `nextReminderAt` timestamp,
  `lastNotifiedAt` timestamp,
  `scheduleCronTaskUid` varchar(65),
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `assessment_reminder_settings_id` PRIMARY KEY(`id`),
  CONSTRAINT `assessment_reminder_settings_user_open_id_unique` UNIQUE(`userOpenId`),
  KEY `assessment_reminder_task_uid_idx` (`scheduleCronTaskUid`)
);

ALTER TABLE `notifications`
  MODIFY COLUMN `type` enum('drill_reminder','training_alert','team_announcement','video_ready','document_shared','achievement','system','assessment_reminder') NOT NULL DEFAULT 'system';

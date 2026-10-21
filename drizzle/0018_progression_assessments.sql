CREATE TABLE IF NOT EXISTS `progression_assessments` (
  `id` int AUTO_INCREMENT NOT NULL,
  `userOpenId` varchar(64) NOT NULL,
  `sport` varchar(64) NOT NULL,
  `position` varchar(64) NOT NULL,
  `score` int NOT NULL,
  `stage` enum('foundation','build','compete','perform') NOT NULL,
  `metricValuesJson` text NOT NULL,
  `focusAreasJson` text NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `progression_assessments_id` PRIMARY KEY(`id`)
);

ALTER TABLE `analysisResults` ADD `poseKeypoints` json;--> statement-breakpoint
ALTER TABLE `analysisResults` ADD `poseVideoInfo` json;--> statement-breakpoint
ALTER TABLE `analysisResults` ADD `annotatedFrameUrl` varchar(1024);--> statement-breakpoint
ALTER TABLE `analysisResults` ADD `mediapipeFrameUrl` varchar(1024);
CREATE TABLE `shoe_cart_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`productId` int NOT NULL,
	`size` varchar(8) NOT NULL,
	`colorway` varchar(64),
	`quantity` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shoe_cart_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shoe_order_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`productId` int NOT NULL,
	`productName` varchar(255) NOT NULL,
	`brand` varchar(64) NOT NULL,
	`imageUrl` text,
	`size` varchar(8) NOT NULL,
	`colorway` varchar(64),
	`quantity` int NOT NULL,
	`unitPriceCents` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `shoe_order_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shoe_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userOpenId` varchar(64) NOT NULL,
	`stripeSessionId` varchar(255),
	`status` enum('pending','paid','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
	`totalCents` int NOT NULL,
	`shippingAddress` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shoe_orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shoe_products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(128) NOT NULL,
	`name` varchar(255) NOT NULL,
	`brand` varchar(64) NOT NULL,
	`category` enum('football_cleats','basketball','jordan','nike_battle','soccer_cleats','training') NOT NULL,
	`tagline` varchar(255),
	`description` text,
	`priceCents` int NOT NULL,
	`originalPriceCents` int,
	`imageUrl` text NOT NULL,
	`imageUrls` text,
	`colorways` text,
	`availableSizes` text,
	`techFeatures` text,
	`surface` enum('grass','turf','indoor','multi') DEFAULT 'multi',
	`sport` enum('football','basketball','soccer','multi') DEFAULT 'multi',
	`ratingTen` int DEFAULT 45,
	`reviewCount` int DEFAULT 0,
	`featured` enum('yes','no') DEFAULT 'no',
	`active` enum('yes','no') DEFAULT 'yes',
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shoe_products_id` PRIMARY KEY(`id`),
	CONSTRAINT `shoe_products_slug_unique` UNIQUE(`slug`)
);

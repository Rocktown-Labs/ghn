CREATE TABLE `abandoned_carts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`email` text,
	`cart_items_json` text NOT NULL,
	`recovered` integer DEFAULT false NOT NULL,
	`last_active_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `abandonedCarts_userId_idx` ON `abandoned_carts` (`user_id`);--> statement-breakpoint
CREATE TABLE `custom_prints` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`digits` text NOT NULL,
	`color` text NOT NULL,
	`size` text NOT NULL,
	`font` text NOT NULL,
	`price` real NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`custom_print_id` text NOT NULL,
	`quantity` integer NOT NULL,
	`unit_price` real NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`custom_print_id`) REFERENCES `custom_prints`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `orderItems_orderId_idx` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `orderItems_customPrintId_idx` ON `order_items` (`custom_print_id`);--> statement-breakpoint
CREATE TABLE `orders` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`email` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`total_price` real NOT NULL,
	`shipping_cost` real NOT NULL,
	`stripe_payment_intent_id` text,
	`shippo_label_id` text,
	`tracking_number` text,
	`shipping_address` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `orders_userId_idx` ON `orders` (`user_id`);--> statement-breakpoint
CREATE INDEX `orders_stripePaymentIntentId_idx` ON `orders` (`stripe_payment_intent_id`);
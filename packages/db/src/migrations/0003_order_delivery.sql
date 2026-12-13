CREATE TABLE `checkouts` (
	`id` text PRIMARY KEY NOT NULL,
	`payload` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `checkout_expiry` ON `checkouts` (`expires`);--> statement-breakpoint
CREATE TABLE `order_mail` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`status` text NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`available` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `mail_due` ON `order_mail` (`available`);
--> statement-breakpoint
CREATE TRIGGER order_received AFTER INSERT ON orders BEGIN
 INSERT INTO order_mail(id,order_id,status) VALUES(NEW.id || ':' || NEW.status,NEW.id,NEW.status);
END;
--> statement-breakpoint
CREATE TRIGGER order_progress AFTER UPDATE OF status ON orders WHEN NEW.status <> OLD.status BEGIN
 INSERT OR IGNORE INTO order_mail(id,order_id,status) VALUES(NEW.id || ':' || NEW.status,NEW.id,NEW.status);
END;

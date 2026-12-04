CREATE UNIQUE INDEX `products_sku_unique`
ON `products` (`sku` COLLATE NOCASE)
WHERE `sku` IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique`
ON `categories` (`name` COLLATE NOCASE);

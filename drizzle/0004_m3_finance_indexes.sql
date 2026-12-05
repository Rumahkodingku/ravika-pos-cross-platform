CREATE INDEX `products_created_at_idx` ON `products` (`created_at`);--> statement-breakpoint
CREATE INDEX `transactions_business_date_payment_idx` ON `transactions` (`business_date`,`payment_method`);--> statement-breakpoint
CREATE INDEX `stock_movements_business_date_product_idx` ON `stock_movements` (`business_date`,`product_id`);--> statement-breakpoint
CREATE INDEX `expenses_business_date_deleted_idx` ON `expenses` (`business_date`,`deleted_at`);--> statement-breakpoint
CREATE INDEX `expenses_business_date_method_idx` ON `expenses` (`business_date`,`payment_method`,`deleted_at`);
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`sku` text,
	`category_id` text,
	`sell_price` integer NOT NULL,
	`cost_price` integer DEFAULT 0 NOT NULL,
	`unit` text DEFAULT 'pcs' NOT NULL,
	`track_stock` integer DEFAULT true NOT NULL,
	`stock_milli` integer DEFAULT 0 NOT NULL,
	`min_stock_milli` integer DEFAULT 0 NOT NULL,
	`is_favorite` integer DEFAULT false NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "products_sell_price_nonnegative" CHECK("products"."sell_price" >= 0),
	CONSTRAINT "products_cost_price_nonnegative" CHECK("products"."cost_price" >= 0),
	CONSTRAINT "products_min_stock_nonnegative" CHECK("products"."min_stock_milli" >= 0)
);
--> statement-breakpoint
CREATE INDEX `products_name_idx` ON `products` (`name`);--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`category_id`);--> statement-breakpoint
CREATE INDEX `products_active_favorite_idx` ON `products` (`is_active`,`is_favorite`);--> statement-breakpoint
CREATE TABLE `return_items` (
	`id` text PRIMARY KEY NOT NULL,
	`return_id` text NOT NULL,
	`transaction_item_id` text NOT NULL,
	`product_id` text,
	`qty_milli` integer NOT NULL,
	`refund_amount` integer NOT NULL,
	`cost_refund` integer NOT NULL,
	FOREIGN KEY (`return_id`) REFERENCES `returns`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`transaction_item_id`) REFERENCES `transaction_items`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "return_items_qty_positive" CHECK("return_items"."qty_milli" > 0),
	CONSTRAINT "return_items_refund_amount_nonnegative" CHECK("return_items"."refund_amount" >= 0),
	CONSTRAINT "return_items_cost_refund_nonnegative" CHECK("return_items"."cost_refund" >= 0)
);
--> statement-breakpoint
CREATE INDEX `return_items_return_idx` ON `return_items` (`return_id`);--> statement-breakpoint
CREATE INDEX `return_items_transaction_item_idx` ON `return_items` (`transaction_item_id`);--> statement-breakpoint
CREATE INDEX `return_items_product_idx` ON `return_items` (`product_id`);--> statement-breakpoint
CREATE TABLE `returns` (
	`id` text PRIMARY KEY NOT NULL,
	`number` text NOT NULL,
	`transaction_id` text NOT NULL,
	`business_date` text NOT NULL,
	`created_at` text NOT NULL,
	`refund_method` text NOT NULL,
	`total_refund` integer NOT NULL,
	`total_cost_refund` integer NOT NULL,
	`reason` text,
	`note` text,
	FOREIGN KEY (`transaction_id`) REFERENCES `transactions`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "returns_total_refund_nonnegative" CHECK("returns"."total_refund" >= 0),
	CONSTRAINT "returns_total_cost_refund_nonnegative" CHECK("returns"."total_cost_refund" >= 0),
	CONSTRAINT "returns_refund_method_valid" CHECK("returns"."refund_method" IN ('cash', 'qris', 'transfer'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `returns_number_unique` ON `returns` (`number`);--> statement-breakpoint
CREATE INDEX `returns_transaction_idx` ON `returns` (`transaction_id`);--> statement-breakpoint
CREATE INDEX `returns_business_date_idx` ON `returns` (`business_date`);--> statement-breakpoint
CREATE TABLE `transaction_items` (
	`id` text PRIMARY KEY NOT NULL,
	`transaction_id` text NOT NULL,
	`product_id` text,
	`product_name` text NOT NULL,
	`sku` text,
	`unit` text NOT NULL,
	`qty_milli` integer NOT NULL,
	`unit_price` integer NOT NULL,
	`line_subtotal` integer NOT NULL,
	`discount_share` integer DEFAULT 0 NOT NULL,
	`line_total` integer NOT NULL,
	`unit_cost` integer NOT NULL,
	`line_cost` integer NOT NULL,
	`returned_qty_milli` integer DEFAULT 0 NOT NULL,
	`refunded_amount` integer DEFAULT 0 NOT NULL,
	`refunded_cost` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`transaction_id`) REFERENCES `transactions`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "transaction_items_qty_positive" CHECK("transaction_items"."qty_milli" > 0),
	CONSTRAINT "transaction_items_unit_price_nonnegative" CHECK("transaction_items"."unit_price" >= 0),
	CONSTRAINT "transaction_items_line_subtotal_nonnegative" CHECK("transaction_items"."line_subtotal" >= 0),
	CONSTRAINT "transaction_items_discount_share_nonnegative" CHECK("transaction_items"."discount_share" >= 0),
	CONSTRAINT "transaction_items_discount_share_valid" CHECK("transaction_items"."discount_share" <= "transaction_items"."line_subtotal"),
	CONSTRAINT "transaction_items_line_total_nonnegative" CHECK("transaction_items"."line_total" >= 0),
	CONSTRAINT "transaction_items_line_total_consistent" CHECK("transaction_items"."line_total" = "transaction_items"."line_subtotal" - "transaction_items"."discount_share"),
	CONSTRAINT "transaction_items_unit_cost_nonnegative" CHECK("transaction_items"."unit_cost" >= 0),
	CONSTRAINT "transaction_items_line_cost_nonnegative" CHECK("transaction_items"."line_cost" >= 0),
	CONSTRAINT "transaction_items_returned_qty_valid" CHECK("transaction_items"."returned_qty_milli" >= 0 AND "transaction_items"."returned_qty_milli" <= "transaction_items"."qty_milli"),
	CONSTRAINT "transaction_items_refunded_amount_valid" CHECK("transaction_items"."refunded_amount" >= 0 AND "transaction_items"."refunded_amount" <= "transaction_items"."line_total"),
	CONSTRAINT "transaction_items_refunded_cost_valid" CHECK("transaction_items"."refunded_cost" >= 0 AND "transaction_items"."refunded_cost" <= "transaction_items"."line_cost")
);
--> statement-breakpoint
CREATE INDEX `transaction_items_transaction_idx` ON `transaction_items` (`transaction_id`);--> statement-breakpoint
CREATE INDEX `transaction_items_product_idx` ON `transaction_items` (`product_id`);--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`number` text NOT NULL,
	`business_date` text NOT NULL,
	`created_at` text NOT NULL,
	`subtotal` integer NOT NULL,
	`discount_type` text,
	`discount_value` integer DEFAULT 0 NOT NULL,
	`discount_amount` integer DEFAULT 0 NOT NULL,
	`total` integer NOT NULL,
	`payment_method` text NOT NULL,
	`cash_received` integer,
	`change_amount` integer DEFAULT 0 NOT NULL,
	`cost_total` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'paid' NOT NULL,
	`item_count` integer DEFAULT 0 NOT NULL,
	CONSTRAINT "transactions_subtotal_nonnegative" CHECK("transactions"."subtotal" >= 0),
	CONSTRAINT "transactions_discount_value_nonnegative" CHECK("transactions"."discount_value" >= 0),
	CONSTRAINT "transactions_discount_amount_nonnegative" CHECK("transactions"."discount_amount" >= 0),
	CONSTRAINT "transactions_total_nonnegative" CHECK("transactions"."total" >= 0),
	CONSTRAINT "transactions_total_consistent" CHECK("transactions"."total" = "transactions"."subtotal" - "transactions"."discount_amount"),
	CONSTRAINT "transactions_cash_sufficient" CHECK("transactions"."cash_received" IS NULL OR "transactions"."cash_received" >= "transactions"."total"),
	CONSTRAINT "transactions_change_nonnegative" CHECK("transactions"."change_amount" >= 0),
	CONSTRAINT "transactions_cost_total_nonnegative" CHECK("transactions"."cost_total" >= 0),
	CONSTRAINT "transactions_item_count_nonnegative" CHECK("transactions"."item_count" >= 0),
	CONSTRAINT "transactions_discount_type_valid" CHECK("transactions"."discount_type" IS NULL OR "transactions"."discount_type" IN ('nominal', 'percent')),
	CONSTRAINT "transactions_payment_method_valid" CHECK("transactions"."payment_method" IN ('cash', 'qris', 'transfer')),
	CONSTRAINT "transactions_status_valid" CHECK("transactions"."status" IN ('paid', 'partially_returned', 'fully_returned'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `transactions_number_unique` ON `transactions` (`number`);--> statement-breakpoint
CREATE INDEX `transactions_date_created_idx` ON `transactions` (`business_date`,`created_at`);--> statement-breakpoint
CREATE INDEX `transactions_payment_method_idx` ON `transactions` (`payment_method`);--> statement-breakpoint
CREATE INDEX `transactions_status_idx` ON `transactions` (`status`);--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`type` text NOT NULL,
	`qty_change_milli` integer NOT NULL,
	`stock_before_milli` integer NOT NULL,
	`stock_after_milli` integer NOT NULL,
	`reference_type` text,
	`reference_id` text,
	`reason` text,
	`note` text,
	`business_date` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "stock_movements_balance" CHECK("stock_movements"."stock_after_milli" = "stock_movements"."stock_before_milli" + "stock_movements"."qty_change_milli"),
	CONSTRAINT "stock_movements_type_valid" CHECK("stock_movements"."type" IN ('sale', 'return', 'adjustment_in', 'adjustment_out', 'initial')),
	CONSTRAINT "stock_movements_reference_type_valid" CHECK("stock_movements"."reference_type" IS NULL OR "stock_movements"."reference_type" IN ('transaction', 'return', 'adjustment'))
);
--> statement-breakpoint
CREATE INDEX `stock_movements_product_created_idx` ON `stock_movements` (`product_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `stock_movements_date_type_idx` ON `stock_movements` (`business_date`,`type`);--> statement-breakpoint
CREATE TABLE `daily_closes` (
	`id` text PRIMARY KEY NOT NULL,
	`business_date` text NOT NULL,
	`opening_cash` integer NOT NULL,
	`cash_sales` integer NOT NULL,
	`non_cash_sales` integer NOT NULL,
	`cash_refunds` integer NOT NULL,
	`non_cash_refunds` integer NOT NULL,
	`cash_expenses` integer NOT NULL,
	`non_cash_expenses` integer NOT NULL,
	`expected_cash` integer NOT NULL,
	`actual_cash` integer NOT NULL,
	`difference` integer NOT NULL,
	`note` text,
	`closed_at` text NOT NULL,
	`updated_at` text NOT NULL,
	CONSTRAINT "daily_closes_opening_cash_nonnegative" CHECK("daily_closes"."opening_cash" >= 0),
	CONSTRAINT "daily_closes_cash_sales_nonnegative" CHECK("daily_closes"."cash_sales" >= 0),
	CONSTRAINT "daily_closes_non_cash_sales_nonnegative" CHECK("daily_closes"."non_cash_sales" >= 0),
	CONSTRAINT "daily_closes_cash_refunds_nonnegative" CHECK("daily_closes"."cash_refunds" >= 0),
	CONSTRAINT "daily_closes_non_cash_refunds_nonnegative" CHECK("daily_closes"."non_cash_refunds" >= 0),
	CONSTRAINT "daily_closes_cash_expenses_nonnegative" CHECK("daily_closes"."cash_expenses" >= 0),
	CONSTRAINT "daily_closes_non_cash_expenses_nonnegative" CHECK("daily_closes"."non_cash_expenses" >= 0),
	CONSTRAINT "daily_closes_expected_cash_nonnegative" CHECK("daily_closes"."expected_cash" >= 0),
	CONSTRAINT "daily_closes_actual_cash_nonnegative" CHECK("daily_closes"."actual_cash" >= 0),
	CONSTRAINT "daily_closes_difference_consistent" CHECK("daily_closes"."difference" = "daily_closes"."actual_cash" - "daily_closes"."expected_cash")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `daily_closes_business_date_unique` ON `daily_closes` (`business_date`);--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` text PRIMARY KEY NOT NULL,
	`business_date` text NOT NULL,
	`category_id` text NOT NULL,
	`amount` integer NOT NULL,
	`payment_method` text NOT NULL,
	`note` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`category_id`) REFERENCES `expense_categories`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "expenses_amount_positive" CHECK("expenses"."amount" > 0),
	CONSTRAINT "expenses_payment_method_valid" CHECK("expenses"."payment_method" IN ('cash', 'non_cash'))
);
--> statement-breakpoint
CREATE INDEX `expenses_date_category_idx` ON `expenses` (`business_date`,`category_id`);--> statement-breakpoint
CREATE INDEX `expenses_payment_method_idx` ON `expenses` (`payment_method`);
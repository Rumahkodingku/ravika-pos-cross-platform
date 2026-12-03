import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const businessProfile = sqliteTable(
  'business_profile',
  {
    id: integer('id').primaryKey(),
    name: text('name').notNull(),
    businessType: text('business_type', {
      enum: ['retail', 'warung_kelontong', 'fnb', 'jasa', 'grosir', 'lainnya'],
    }).notNull(),
    address: text('address'),
    phone: text('phone'),
    receiptFooter: text('receipt_footer').notNull().default('Terima kasih'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [check('business_profile_singleton', sql`${table.id} = 1`)],
);

export const appSettings = sqliteTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

import { expect, it } from '@jest/globals';

import { getDashboardData } from '@/db/read-models/dashboard';
import {
  getReportProducts,
  getReportSummary,
  getReportTransactions,
} from '@/db/read-models/reports';
import { getReportStock } from '@/db/read-models/stock';
import { createTestDb } from '../helpers/test-db';
import { createTestReadClient } from '../helpers/test-read-client';

const perfIt = process.env.RUN_REPORT_PERF === '1' ? it : it.skip;

function seedLargeFixture() {
  const { sqlite } = createTestDb();
  const insertProduct = sqlite.prepare(
    `INSERT INTO products (id, name, sku, sell_price, cost_price, unit, track_stock,
      stock_milli, min_stock_milli, is_favorite, is_active, created_at, updated_at)
     VALUES (?, ?, ?, 15000, 10000, 'pcs', 1, 1000000, 1000, 0, 1, '2025-01-01T00:00:00.000Z', '2025-01-01T00:00:00.000Z')`,
  );
  const insertTransaction = sqlite.prepare(
    `INSERT INTO transactions (id, number, business_date, created_at, subtotal, discount_type,
      discount_value, discount_amount, total, payment_method, cash_received, change_amount,
      cost_total, status, item_count)
     VALUES (?, ?, ?, ?, 15000, NULL, 0, 0, 15000, ?, 15000, 0, 10000, 'paid', 1)`,
  );
  const insertItem = sqlite.prepare(
    `INSERT INTO transaction_items (id, transaction_id, product_id, product_name, sku, unit,
      qty_milli, unit_price, line_subtotal, discount_share, line_total, unit_cost, line_cost,
      returned_qty_milli, refunded_amount, refunded_cost)
     VALUES (?, ?, ?, ?, ?, 'pcs', 1000, 15000, 15000, 0, 15000, 10000, 10000, 0, 0, 0)`,
  );

  const products = Array.from({ length: 50 }, (_, index) => ({
    id: `product-${index}`,
    name: `Produk ${index}`,
    sku: `SKU-${index}`,
  }));

  sqlite.transaction(() => {
    for (const product of products) {
      insertProduct.run(product.id, product.name, product.sku);
    }
    for (let index = 0; index < 100_000; index += 1) {
      const product = products[index % products.length]!;
      const day = String((index % 28) + 1).padStart(2, '0');
      const month = String(((index / 28) % 12) + 1).padStart(2, '0');
      const date = `2026-${month}-${day}`;
      const id = `tx-${index}`;
      insertTransaction.run(
        id,
        `TRX-${index}`,
        date,
        `2026-${month}-${day}T02:00:00.000Z`,
        index % 2 === 0 ? 'cash' : 'qris',
      );
      insertItem.run(`item-${index}`, id, product.id, product.name, product.sku);
    }
  })();

  return { sqlite, client: createTestReadClient(sqlite) };
}

perfIt(
  'reports stay under two seconds on 100k transactions',
  async () => {
    const { client } = seedLargeFixture();
    const range = { from: '2026-12-01', to: '2026-12-31' };

    const timings: Record<string, number> = {};
    const measure = async (name: string, run: () => Promise<unknown>) => {
      const started = performance.now();
      await run();
      timings[name] = performance.now() - started;
    };

    await measure('summary', () => getReportSummary(client, range));
    await measure('products', () => getReportProducts(client, range, 50, 0));
    await measure('transactions', () =>
      getReportTransactions(client, { range }, 50),
    );
    await measure('stock', () => getReportStock(client, '2026-12-31', 50, 0));
    await measure('dashboard', () => getDashboardData(client, '2026-12-31'));

    for (const [name, elapsed] of Object.entries(timings)) {
      expect({ name, underTwoSeconds: elapsed < 2000 }).toEqual({
        name,
        underTwoSeconds: true,
      });
    }
  },
  120_000,
);

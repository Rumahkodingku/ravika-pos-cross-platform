# SPESIFIKASI TEKNIS — M1 CATALOG & INVENTORY

| Field             | Nilai                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Nama Dokumen      | Spesifikasi Teknis M1 — Catalog & Inventory                                                           |
| Versi             | 1.0                                                                                                   |
| Status            | Done — verified on device and CI                                                                    |
| Tanggal           | 3 Desember 2026                                                                                       |
| Milestone         | M1 Catalog & Inventory                                                                                |
| Target Rilis      | v0.2 Catalog                                                                                          |
| Dokumen Acuan     | `docs/PRD.md` v1.0, `docs/ARCHITECTURE.md` v1.0, `docs/DESIGN_SYSTEM.md` v1.0, `docs/ROADMAP.md` v1.0 |
| Dependency        | M0 Done                                                                                               |
| Package Android   | `com.ravika.pos`                                                                                      |
| Versi Aplikasi M1 | `0.2.0` (`versionCode` 2)                                                                             |

---

## 0. Tujuan Dokumen

Dokumen ini mengubah epic M1 di `docs/ROADMAP.md` menjadi spesifikasi teknis yang bisa dieksekusi tanpa keputusan terbuka. Fokus M1:

- onboarding dan profil usaha,
- PIN opsional,
- katalog produk dan kategori,
- stok awal, penyesuaian, ledger, stok kritis, nilai stok,
- query layer, test, dan demo device.

M1 **tidak** mengimplementasikan kasir, checkout, transaksi, retur, laporan, pengeluaran, atau backup/restore penuh.

### 0.1 Keputusan yang Dikunci

| #    | Topik                  | Keputusan                                                                                                                                                                       | Konsekuensi                                                   |
| ---- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| D-01 | Hard delete produk     | Produk boleh dihapus permanen jika hanya memiliki mutasi `initial` dan belum pernah dijual, diretur, atau disesuaikan. Mutasi `initial` ikut dihapus dalam transaksi yang sama. | PRD PROD-015 perlu catatan pengecualian.                      |
| D-02 | Alasan adjustment      | `stok awal` hanya untuk mutasi `initial` saat produk dibuat. Adjustment manual memakai: restock, rusak, hilang, koreksi, stok opname, lainnya.                                  | PRD INV-005 perlu catatan.                                    |
| D-03 | UI stok                | Tab Produk menampilkan summary nilai stok, section stok kritis, dan chip filter. Penyesuaian dan ledger tetap di route produk.                                                  | Tidak ada route inventaris terpisah di M1.                    |
| D-04 | Checklist Beranda      | 2 item aktif: tambah produk, atur stok minimum. 2 item disabled: transaksi pertama (M2), backup pertama (M4).                                                                   | Checklist jujur terhadap scope M1.                            |
| D-05 | Reset data             | Reset data diimplementasikan di M1. Restore disembunyikan sampai M4.                                                                                                            | Reset menghapus DB, snapshot auto, dan kembali ke onboarding. |
| D-06 | PIN setelah onboarding | Setelah onboarding selesai dengan PIN, sesi tetap terbuka. PIN baru diminta pada cold start berikutnya atau setelah background >=5 menit.                                       | Tidak ada lock mendadak setelah wizard.                       |
| D-07 | SKU                    | Simpan versi trimmed, pertahankan huruf asli. Unik `COLLATE NOCASE`.                                                                                                            | `ABC` dan `abc` konflik; tampilan mengikuti input.            |
| D-08 | Nilai stok             | Nilai stok = jumlah `round(stock_milli × cost_price / 1000)` untuk semua produk `track_stock=true`, aktif maupun nonaktif. Stok kritis hanya produk aktif.                      | Mengikuti BR-040 dan INV-009.                                 |
| D-09 | PIN encoding           | Hash dan salt disimpan Base64 di `app_settings`. Implementasi Base64 lokal + test, tanpa dependency baru.                                                                       | Menghindari `Buffer`/`btoa` yang tidak konsisten di Hermes.   |

### 0.2 Amandemen PRD yang Wajib

M1 WAJIB memperbarui `docs/PRD.md`:

1. **PROD-015**: tambah pengecualian hard delete jika produk hanya punya mutasi `initial`.
2. **INV-005**: tandai `stok awal` sebagai alasan khusus mutasi `initial`, bukan pilihan adjustment manual.
3. **Catatan produk**: produk yang dihapus dengan hanya mutasi `initial` menghapus mutasi tersebut, bukan meninggalkan ledger yatim.

Tanpa amandemen ini, spec dan PRD dianggap drift.

---

## 1. Ruang Lingkup

### 1.1 Termasuk

- Full schema P0 di database.
- Onboarding 3 langkah + profil usaha.
- PIN PBKDF2, lock, cooldown, ubah/nonaktifkan, reset data.
- Katalog produk: list, search, filter, create, edit, aktif/nonaktif, favorite, delete.
- Kategori produk: list, count, create, rename, delete.
- Inventaris: stok awal, adjustment masuk/keluar, ledger, stok kritis, nilai stok, warning negatif.
- Query layer TanStack Query + invalidasi.
- Unit, DB, component, Maestro test.
- Settings hub: Profil, PIN, Tentang, Reset Data.
- Light/dark, font scale 1.3, a11y untuk semua layar baru.

### 1.2 Tidak Termasuk

- Kasir, cart, checkout, payment, struk.
- Transaksi, retur, laporan, dashboard angka.
- Pengeluaran dan tutup buku UI.
- Backup/restore file `.ravika`. Hanya reset data.
- Barcode, kamera, printer, cloud, QRIS, multi-user, multi-outlet.
- Foto produk.
- P1/P2/P3.

### 1.3 Dependency M0 yang Dipakai

- `DatabaseProvider`, `DatabaseManager`, migrations.
- `Screen`, `Header`, `Button`, `IconButton`, `Input`, `Card`, `Badge`, `EmptyState`, `ErrorState`, `Skeleton`.
- TanStack Query client, Zustand, RHF, Zod, Drizzle, `Result`.
- `/dev/ui` gallery.
- Jest dua project, better-sqlite3, Maestro.
- Brand assets, app config, EAS preview/development.

---

## 2. Struktur Target M1

```text
src/
├── app/
│   ├── onboarding.tsx
│   ├── kunci.tsx
│   ├── (tabs)/
│   │   ├── index.tsx              # Beranda + checklist
│   │   ├── produk.tsx             # CatalogScreen
│   │   └── lainnya.tsx            # SettingsHubScreen
│   ├── produk/
│   │   ├── baru.tsx
│   │   ├── [id].tsx
│   │   ├── kategori.tsx
│   │   └── [id]/
│   │       ├── stok.tsx
│   │       └── mutasi.tsx
│   ├── pengaturan/
│   │   ├── index.tsx
│   │   ├── profil.tsx
│   │   ├── pin.tsx
│   │   └── tentang.tsx
│   └── dev/ui.tsx
├── core/
│   ├── domain/
│   │   ├── money.ts
│   │   ├── quantity.ts
│   │   ├── date.ts
│   │   └── stock.ts
│   └── utils/
│       ├── base64.ts
│       └── debounce.ts
├── db/
│   ├── schema/
│   │   ├── catalog.ts
│   │   ├── sales.ts
│   │   ├── inventory.ts
│   │   ├── finance.ts
│   │   ├── system.ts
│   │   ├── relations.ts
│   │   └── index.ts
│   ├── read-models/stock.ts
│   └── settings.ts
├── features/
│   ├── catalog/
│   │   ├── components/
│   │   ├── domain/
│   │   ├── hooks/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── screens/
│   │   ├── services/
│   │   └── index.ts
│   ├── inventory/
│   │   ├── components/
│   │   ├── domain/
│   │   ├── hooks/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── screens/
│   │   ├── services/
│   │   └── index.ts
│   └── system/
│       ├── components/pin-keypad.tsx
│       ├── hooks/
│       ├── repositories/
│       ├── schemas/
│       ├── screens/
│       ├── services/
│       └── index.ts
├── providers/
│   └── session-provider.tsx
├── stores/
│   └── session-store.ts
└── ui/
    └── components/
        ├── currency-input.tsx
        ├── quantity-input.tsx
        ├── search-input.tsx
        ├── select.tsx
        ├── switch-row.tsx
        ├── chip.tsx
        ├── list-item.tsx
        ├── confirm-dialog.tsx
        ├── form-field.tsx
        └── scroll-screen.tsx
```

Aturan route tetap: route hanya re-export screen atau membaca params. Tidak ada SQL/service di route.

---

## 3. Schema Database

### 3.1 Tabel yang Sudah Ada

| Tabel                  | Status | Catatan                 |
| ---------------------- | ------ | ----------------------- |
| `business_profile`     | Ada    | Singleton `id=1`, CHECK |
| `app_settings`         | Ada    | Key-value JSON          |
| `expense_categories`   | Ada    | 4 seed, unique NOCASE   |
| `__drizzle_migrations` | Ada    | Dikelola Drizzle        |

### 3.2 Tabel Baru

Semua kolom WAJIB identik dengan `docs/PRD.md` 13.2. Nama file:

| File                         | Tabel                                                          |
| ---------------------------- | -------------------------------------------------------------- |
| `src/db/schema/catalog.ts`   | `categories`, `products`                                       |
| `src/db/schema/sales.ts`     | `transactions`, `transaction_items`, `returns`, `return_items` |
| `src/db/schema/inventory.ts` | `stock_movements`                                              |
| `src/db/schema/finance.ts`   | tambah `expenses`, `daily_closes`                              |
| `src/db/schema/relations.ts` | semua relations                                                |
| `src/db/schema/index.ts`     | re-export semua                                                |

### 3.3 `categories` dan `products`

```ts
// src/db/schema/catalog.ts
import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const products = sqliteTable(
  'products',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    sku: text('sku'),
    categoryId: text('category_id').references(() => categories.id, { onDelete: 'restrict' }),
    sellPrice: integer('sell_price').notNull(),
    costPrice: integer('cost_price').notNull().default(0),
    unit: text('unit').notNull().default('pcs'),
    trackStock: integer('track_stock', { mode: 'boolean' }).notNull().default(true),
    stockMilli: integer('stock_milli').notNull().default(0),
    minStockMilli: integer('min_stock_milli').notNull().default(0),
    isFavorite: integer('is_favorite', { mode: 'boolean' }).notNull().default(false),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('products_name_idx').on(table.name),
    index('products_category_idx').on(table.categoryId),
    index('products_active_favorite_idx').on(table.isActive, table.isFavorite),
    check('products_sell_price_nonnegative', sql`${table.sellPrice} >= 0`),
    check('products_cost_price_nonnegative', sql`${table.costPrice} >= 0`),
    check('products_min_stock_nonnegative', sql`${table.minStockMilli} >= 0`),
  ],
);
```

`products.stockMilli` boleh negatif. Jangan tambah CHECK stok >= 0.

### 3.4 `stock_movements`

```ts
export const stockMovements = sqliteTable(
  'stock_movements',
  {
    id: text('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'restrict' }),
    type: text('type', {
      enum: ['sale', 'return', 'adjustment_in', 'adjustment_out', 'initial'],
    }).notNull(),
    qtyChangeMilli: integer('qty_change_milli').notNull(),
    stockBeforeMilli: integer('stock_before_milli').notNull(),
    stockAfterMilli: integer('stock_after_milli').notNull(),
    referenceType: text('reference_type', {
      enum: ['transaction', 'return', 'adjustment'],
    }),
    referenceId: text('reference_id'),
    reason: text('reason'),
    note: text('note'),
    businessDate: text('business_date').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('stock_movements_product_created_idx').on(table.productId, table.createdAt),
    index('stock_movements_date_type_idx').on(table.businessDate, table.type),
    check(
      'stock_movements_balance',
      sql`${table.stockAfterMilli} = ${table.stockBeforeMilli} + ${table.qtyChangeMilli}`,
    ),
  ],
);
```

`initial`: `qtyChangeMilli > 0`, `referenceType = null`, `referenceId = null`, `reason = 'Stok awal'`.
`adjustment_in/out`: `referenceType = 'adjustment'`, `referenceId = null`.
`sale/return`: dipakai M2, `referenceType` transaction/return.

### 3.5 Sales dan Finance

Tabel `transactions`, `transaction_items`, `returns`, `return_items`, `expenses`, `daily_closes` WAJIB dibuat sekarang untuk full schema M1-E1. Tidak ada UI, repository, atau service yang menulis tabel ini di M1, kecuali test schema/relasi.

Constraint WAJIB dari ARCH 8.7:

- `transactions.total = subtotal - discount_amount`
- `transaction_items.qty_milli > 0`
- `transaction_items.discount_share <= line_subtotal`
- `transaction_items.returned_qty_milli <= qty_milli`
- `transaction_items.refunded_amount <= line_total`
- `transaction_items.refunded_cost <= line_cost`
- `transactions.cash_received IS NULL OR cash_received >= total`
- `transactions.change_amount >= 0`
- `returns.total_refund >= 0`
- `daily_closes.difference = actual_cash - expected_cash`
- `expenses.amount > 0`
- enum status/payment valid.

Jangan menambah trigger atau view.

### 3.6 Index dan Custom SQL

Wajib:

```sql
CREATE UNIQUE INDEX products_sku_unique
ON products (sku COLLATE NOCASE)
WHERE sku IS NOT NULL;

CREATE UNIQUE INDEX categories_name_unique
ON categories (name COLLATE NOCASE);
```

Index Drizzle:

| Tabel               | Index                                                                      |
| ------------------- | -------------------------------------------------------------------------- |
| `products`          | `name`, `category_id`, `(is_active, is_favorite)`                          |
| `transactions`      | `number` unique, `(business_date, created_at)`, `payment_method`, `status` |
| `transaction_items` | `transaction_id`, `product_id`                                             |
| `returns`           | `number` unique, `transaction_id`, `business_date`                         |
| `return_items`      | `return_id`, `transaction_item_id`, `product_id`                           |
| `stock_movements`   | `(product_id, created_at)`, `(business_date, type)`                        |
| `expenses`          | `(business_date, category_id)`, `payment_method`                           |
| `daily_closes`      | `business_date` unique                                                     |

`expense_categories_name_unique` sudah ada; jangan duplikasi.

### 3.7 Relations

`relations.ts` wajib memuat:

- categories ↔ products
- products ↔ transactionItems, returnItems, stockMovements
- transactions ↔ items, returns
- transactionItems ↔ transaction, product, returnItems
- returns ↔ transaction, items
- returnItems ↔ return, transactionItem, product
- stockMovements ↔ product
- expenseCategories ↔ expenses

Gunakan `db.query` hanya untuk relasi sederhana. List dan agregasi memakai `select`/read model.

### 3.8 Migrations

- `npx drizzle-kit generate` → migration schema baru.
- `npx drizzle-kit generate --custom --name=m1_catalog_indexes` → partial/unique index SQL.
- Jangan mengedit migration M0.
- Test migrasi:
  1. DB kosong → semua migrasi → schema lengkap.
  2. DB M0 (2 migrasi, 4 expense categories, optional product? M0 no products) → migrasi M1 → data M0 tetap.
  3. Migrasi M1 dua kali idempotent.

Fixture M0 bisa dibuat dari SQL migration `0000`/`0001` di helper test; tidak perlu file biner.

---

## 4. Domain Layer

### 4.1 Money

`src/core/domain/money.ts`:

```ts
export type Rupiah = number & { readonly __rupiah: unique symbol };
export function asRupiah(value: number): Rupiah;
export function sumRupiah(values: Rupiah[]): Rupiah;
export function roundHalfUp(value: number): number;
export function percentOf(value: Rupiah, percent: number): Rupiah;
export function formatIDR(value: Rupiah): string;       // Rp15.000
export function parseIDRInput(value: string): Rupiah | null;
```

Aturan:

- Integer rupiah, tanpa sen.
- `roundHalfUp(0.5) = 1`; nilai negatif tidak dipakai untuk uang.
- `formatIDR` memakai `Intl.NumberFormat('id-ID')`; fallback manual bila Intl tidak lengkap.
- `parseIDRInput` hanya digit; kosong → null; `0` valid.
- Jangan `toFixed`.
- `percentOf` memakai `roundHalfUp`.

### 4.2 Quantity

`src/core/domain/quantity.ts`:

```ts
export type QtyMilli = number & { readonly __qtyMilli: unique symbol };
export function asQtyMilli(value: number): QtyMilli;
export function parseQtyInput(value: string): QtyMilli | null;
export function formatQty(value: QtyMilli, unit?: string): string;
export function multiplyMoneyByQty(price: Rupiah, qty: QtyMilli): Rupiah;
```

Aturan:

- 1 = 0,001. 1,5 kg = 1500.
- Input menerima `,` dan `.`; maksimal 3 desimal; kosong → null.
- `formatQty(1500)` = `1,5`; `10000` = `10`; trailing zero dihapus.
- `multiplyMoneyByQty(15000, 500)` = 7500.
- Qty negatif hanya untuk perubahan stok keluar, bukan input form penjualan.
- `asQtyMilli` menolak non-integer.

### 4.3 SKU dan Stock

`src/features/catalog/domain/sku.ts`:

```ts
export function normalizeSku(value: string | null | undefined): string | null;
```

- Trim spasi.
- String kosong → null.
- Tidak mengubah case.
- Maksimal 50 karakter setelah trim.

`src/core/domain/stock.ts`:

```ts
export function stockAfter(beforeMilli: QtyMilli, changeMilli: number): number;
export function isLowStock(stockMilli: number, minStockMilli: number): boolean;
export function isNegativeStock(stockMilli: number): boolean;
export function stockValue(stockMilli: number, costPrice: Rupiah): Rupiah;
```

- `isLowStock` = `stock <= min`; produk dengan min 0 dan stok 0 dianggap kritis.
- `stockValue` = `roundHalfUp(stockMilli * costPrice / 1000)`, boleh negatif jika stok negatif.
- `stockAfter` hanya aritmetika integer; test invariant.

### 4.4 Date

`src/core/domain/date.ts` minimal:

```ts
export type BusinessDate = string & { readonly __businessDate: unique symbol };
export function nowBusinessDate(clock: Clock): BusinessDate;
export function formatDateTimeID(iso: string): string; // 03 Des 2026, 14:05
export function formatDateID(iso: string): string;     // 03 Des 2026
export function isValidBusinessDate(value: string): boolean;
```

- `business_date` lokal `YYYY-MM-DD`.
- Timestamp ISO UTC.
- Test `TZ=Asia/Jakarta`.

### 4.5 PIN Crypto

`src/core/utils/base64.ts`:

```ts
export function bytesToBase64(bytes: Uint8Array): string;
export function base64ToBytes(value: string): Uint8Array;
```

Test round-trip untuk 0, 1, 2, 3 byte dan 16/32 byte.

`src/features/system/domain/pin.ts`:

```ts
export const PIN_ITERATIONS = 100_000;
export const PIN_ALGO_VERSION = 1;

export function validatePinFormat(pin: string): boolean;
export function hashPin(pin: string, salt: Uint8Array): Uint8Array;
export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean;
```

- Import `pbkdf2` dari `@noble/hashes/pbkdf2`, `sha256` dari `@noble/hashes/sha2`.
- `pbkdf2(sha256, utf8ToBytes(pin), salt, { c: 100_000, dkLen: 32 })`.
- Salt 16 byte dari `expo-crypto.getRandomBytes(16)`.
- `constantTimeEqual` membandingkan panjang dan XOR semua byte.
- PIN 4–6 digit angka. Jangan trim spasi menjadi valid; reject spasi.

### 4.6 Error Model

`ValidationError` WAJIB membawa detail per field:

```ts
export class ValidationError extends AppError {
  constructor(
    readonly details: Record<string, string>,
    userMessage = 'Periksa kembali isian.',
  ) {
    super('VALIDATION_FAILED', userMessage);
  }
}
```

Subclass lain tetap bisa memakai constructor `AppError`. Service memetakan:

| Situasi              | Error                                     |
| -------------------- | ----------------------------------------- |
| SKU duplikat         | `ConflictError('SKU_DUPLICATE', ...)`     |
| Kategori dipakai     | `ConflictError('CATEGORY_IN_USE', ...)`   |
| Produk punya riwayat | `ConflictError('PRODUCT_IN_USE', ...)`    |
| Produk tidak ada     | `NotFoundError('PRODUCT_NOT_FOUND', ...)` |
| PIN salah            | `AuthError('AUTH_PIN_INVALID', ...)`      |
| PIN cooldown         | `AuthError('AUTH_PIN_LOCKED', ...)`       |
| Form invalid         | `ValidationError`                         |
| Bug invariant        | `InvariantError` exception                |

`ValidationError.details` dipetakan ke `setError` RHF.

---

## 5. Data Access

### 5.1 Settings Wrapper

`src/db/settings.ts`:

```ts
export type AppSettingKey =
  | 'onboarding_completed'
  | 'onboarding_step'
  | 'checklist_dismissed'
  | 'pin_enabled'
  | 'pin_hash'
  | 'pin_salt'
  | 'pin_iterations'
  | 'pin_algo_version'
  | 'pin_failed_attempts'
  | 'pin_lock_until'
  | 'last_write_at';

export function getSetting<T>(db: Executor, key: AppSettingKey): T | null;
export function setSetting<T>(db: Executor, key: AppSettingKey, value: T, now: string): void;
export function deleteSetting(db: Executor, key: AppSettingKey): void;
export function touchDataChanged(db: Executor, now: string): void;
```

- `value` disimpan `JSON.stringify`.
- `getSetting` parse JSON; data korup → null + `logger.warn`, bukan crash.
- `touchDataChanged` set `last_write_at` ISO.
- Semua service tulis M1 memanggil `touchDataChanged` di transaksi yang sama.
- Jangan membaca key mentah dari komponen.

### 5.2 Repositories

| Repository                                    | Fungsi Minimum                                                                                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `catalog/repositories/product.repository.ts`  | `findProductById`, `findProductBySku`, `listProducts`, `countProductHistory`, `insertProduct`, `updateProduct`, `deleteProduct`, `setProductActive`, `hasOnlyInitialMovements` |
| `catalog/repositories/category.repository.ts` | `listCategoriesWithCount`, `findCategoryById`, `findCategoryByName`, `insertCategory`, `updateCategory`, `deleteCategory`, `countProductsInCategory`                           |
| `inventory/repositories/stock.repository.ts`  | `insertStockMovement`, `listStockMovements`, `listCriticalStock`, `listTrackedStockForValue`                                                                                   |
| `system/repositories/settings.repository.ts`  | wrapper `settings.ts` + `getBootstrapState`                                                                                                                                    |
| `system/repositories/profile.repository.ts`   | `getBusinessProfile`, `upsertBusinessProfile`, `updateBusinessProfile`                                                                                                         |
| `system/repositories/pin.repository.ts`       | `readPinState`, `writePinState`, `clearPinState`, `recordPinFailure`, `clearPinFailures`                                                                                       |

Aturan:

- Repository tidak membuka transaksi.
- Menerima `db`/`tx`.
- Pilih kolom minimal.
- `listProducts` memakai limit dan filter; search `LIKE` dengan escape `%`/`_`.
- `countProductHistory` menghitung transaksi, retur, mutasi non-initial.
- `hasOnlyInitialMovements` true jika semua movement bertipe `initial` (dan minimal 1).
- `deleteProduct` hanya dipanggil setelah service memvalidasi.

### 5.3 Services

| Service                                     | Use Case                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| `catalog/services/product.service.ts`       | `createProduct`, `updateProduct`, `setProductActive`, `deleteProduct`  |
| `catalog/services/category.service.ts`      | `createCategory`, `updateCategory`, `deleteCategory`                   |
| `inventory/services/stock.service.ts`       | `adjustStock`                                                          |
| `inventory/services/stock-query.service.ts` | `getStockSummary`, `getCriticalStock`, `getStockMovements`             |
| `system/services/onboarding.service.ts`     | `getOnboardingState`, `saveOnboardingStep`, `completeOnboarding`       |
| `system/services/profile.service.ts`        | `updateProfile`                                                        |
| `system/services/pin.service.ts`            | `enablePin`, `disablePin`, `changePin`, `verifyPin`, `getPinLockState` |
| `system/services/settings.service.ts`       | `getBootstrapState`, `dismissChecklist`                                |

Service rules:

- Validasi command dengan Zod.
- Jalankan domain.
- Buka transaksi bila menulis >1 tabel.
- Kembalikan `Result`.
- Tidak menyentuh React, router, file system (kecuali reset di provider).
- Jangan `await` di dalam transaksi.
- PBKDF2 dihitung sebelum transaksi.

### 5.4 Transaksi Kritis

#### Create Product

Dalam satu transaksi:

1. Validasi command.
2. Cek SKU duplikat jika ada.
3. Insert `products`.
4. Jika `trackStock && stockMilli > 0`, insert `stock_movements` tipe `initial`:
   - before 0,
   - change `stockMilli`,
   - after `stockMilli`,
   - reason `Stok awal`,
   - `business_date` hari ini.
5. `touchDataChanged`.
6. Return product.

Jika insert movement gagal, product rollback.

#### Update Product

- Update field non-stok.
- Jangan mengubah `stockMilli`.
- `stockMilli`/`minStockMilli` dari form edit diabaikan; min stock boleh diubah.
- SKU duplikat → `SKU_DUPLICATE`.
- `touchDataChanged`.

#### Delete Product

1. Cek product ada.
2. Cek transaksi/retur.
3. Cek mutasi:
   - jika ada mutation selain `initial` → `PRODUCT_IN_USE`.
   - jika hanya `initial` → boleh.
4. Hapus semua `stock_movements` initial milik produk.
5. Hapus product.
6. `touchDataChanged`.

Jika ada transaksi/retur, FK restrict juga harus menolak.

#### Adjust Stock

1. Validasi product ada dan `trackStock=true`.
2. Qty > 0, alasan valid, catatan ≤200.
3. Hitung before/after.
4. Update `products.stockMilli = after`.
5. Insert `stock_movements`:
   - type `adjustment_in`/`adjustment_out`,
   - qty change positif/negatif,
   - `reference_type='adjustment'`,
   - `reference_id=null`,
   - reason label,
   - business date hari ini.
6. `touchDataChanged`.

Stok negatif diizinkan. UI menampilkan warning.

#### Category Delete

- Count products (semua status) > 0 → `CATEGORY_IN_USE`.
- Hapus category.
- `touchDataChanged`.

### 5.5 Onboarding

`getOnboardingState(db)`:

```ts
{
  completed: boolean;
  step: 1 | 2 | 3;
  profile: BusinessProfile | null;
  pinEnabled: boolean;
}
```

- `onboarding_completed` default false.
- `onboarding_step` default 1.
- Step disimpan setelah langkah selesai.
- Step 1: nama 1–100.
- Step 2: business type enum.
- Step 3: PIN opsional.
- `completeOnboarding`:
  1. Validasi.
  2. Hash PIN jika diaktifkan.
  3. Transaksi: upsert profile id=1, set settings onboarding_completed true, step 3, pin settings.
  4. `touchDataChanged`.
  5. Return.
- `receipt_footer` default `Terima kasih`.
- `created_at`/`updated_at` ISO.
- Jika profile sudah ada, update; jangan insert id=2.

### 5.6 PIN Service

`readPinState` membaca `pin_enabled`, hash, salt, iterations, algo version, failed attempts, lock until.

`enablePin(pin)`:

- Validate 4–6 digit.
- Salt 16 byte.
- Hash 32 byte.
- Simpan Base64.
- `pin_enabled=true`, iterations 100000, algo 1.
- Reset failed attempts/lock.
- Jangan simpan PIN plaintext.

`verifyPin(pin, now)`:

1. Baca state.
2. Jika lock_until > now → `AUTH_PIN_LOCKED` dengan `retryAfterSeconds`.
3. Jika cooldown sudah lewat, reset failed attempts/lock.
4. Hash input dengan salt tersimpan.
5. Constant-time compare.
6. Salah: increment failed attempts; jika >=5 set lock_until = now + 30s; return `AUTH_PIN_INVALID` atau `AUTH_PIN_LOCKED` pada percobaan ke-5.
7. Benar: reset attempts/lock; return ok.

`changePin(oldPin, newPin)` dan `disablePin(oldPin)` wajib verify old PIN.

`getPinLockState(now)` mengembalikan `{ locked, retryAfterSeconds, failedAttempts }`.

### 5.7 Reset Data

Orkestrasi di `DatabaseProvider.resetDatabase()`:

1. Tutup client.
2. `SQLite.deleteDatabaseAsync('ravika.db')`.
3. Hapus `Paths.document/backups/auto` jika ada.
4. `manager.initialize()`.
5. Set state DB baru + increment `dbEpoch`.
6. `queryClient.clear()`.
7. Reset session store.
8. Return.

UI wajib:

- Konfirmasi teks `HAPUS`.
- PIN jika aktif (dari pengaturan).
- Tanpa PIN dari layar kunci, setelah konfirmasi `HAPUS` dan warning data hilang.
- Restore disembunyikan sampai M4.

Jika delete database gagal, jangan set state ready; tampilkan error dan biarkan DB lama.

---

## 6. State dan Query Layer

### 6.1 Query Keys

Tambahkan ke `src/core/query/query-keys.ts`:

```ts
export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters) => ['products', 'list', filters] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  stock: {
    summary: ['stock', 'summary'] as const,
    critical: ['stock', 'critical'] as const,
    movements: (productId: string) => ['stock', 'movements', productId] as const,
  },
  settings: {
    profile: ['settings', 'profile'] as const,
    app: ['settings', 'app'] as const,
  },
} as const;
```

`ProductFilters`:

```ts
type ProductFilters = {
  search: string;
  categoryId: string | null;
  status: 'active' | 'inactive' | 'all';
  lowStockOnly: boolean;
};
```

Normalisasi search trim + lowercase sebelum key. Jangan taruh `Date`/class di key.

### 6.2 Hooks

| Hook                                                                                | Tipe     | Query              |
| ----------------------------------------------------------------------------------- | -------- | ------------------ |
| `useProducts(filters)`                                                              | infinite | `products.list`    |
| `useProduct(id)`                                                                    | query    | `products.detail`  |
| `useCategories()`                                                                   | query    | `categories.all`   |
| `useStockSummary()`                                                                 | query    | `stock.summary`    |
| `useCriticalStock()`                                                                | query    | `stock.critical`   |
| `useStockMovements(productId)`                                                      | infinite | `stock.movements`  |
| `useBusinessProfile()`                                                              | query    | `settings.profile` |
| `useBootstrap()`                                                                    | query    | `settings.app`     |
| `useCreateProduct`, `useUpdateProduct`, `useDeleteProduct`, `useSetProductActive`   | mutation | —                  |
| `useCreateCategory`, `useUpdateCategory`, `useDeleteCategory`                       | mutation | —                  |
| `useAdjustStock`                                                                    | mutation | —                  |
| `useCompleteOnboarding`, `useSaveOnboardingStep`                                    | mutation | —                  |
| `useUpdateProfile`, `useEnablePin`, `useDisablePin`, `useChangePin`, `useVerifyPin` | mutation | —                  |
| `useResetData`                                                                      | mutation | —                  |

Semua query function memakai `unwrapResult`. `retry: false`, `networkMode: 'always'` dari query client.

### 6.3 Invalidasi

| Mutasi                        | Invalidasi                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Create product                | `products.all`, `stock.summary`, `stock.critical`                                                                   |
| Update product                | `products.detail`, `products.list`, `products.all`, `stock.summary`, `stock.critical`                               |
| Set active                    | `products.all`, `stock.critical`, `stock.summary`                                                                   |
| Delete product                | `products.all`, `stock.summary`, `stock.critical`                                                                   |
| Category create/update/delete | `categories.all`, `products.all`                                                                                    |
| Adjust stock                  | `products.detail`, `products.list`, `products.all`, `stock.movements(productId)`, `stock.summary`, `stock.critical` |
| Complete onboarding           | `settings.profile`, `settings.app`                                                                                  |
| Save onboarding step          | `settings.app`                                                                                                      |
| Update profile                | `settings.profile`, `settings.app`                                                                                  |
| PIN change                    | `settings.app`                                                                                                      |
| Reset                         | `queryClient.clear()`                                                                                               |

Jangan invalidate seluruh cache untuk mutasi biasa.

### 6.4 Types

```ts
export type ProductStatusFilter = 'active' | 'inactive' | 'all';

export type ProductFilters = {
  search: string;
  categoryId: string | null;
  status: ProductStatusFilter;
  lowStockOnly: boolean;
};

export type ProductListRow = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  categoryName: string | null;
  sellPrice: number;
  costPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StockSummary = {
  value: number;
  trackedCount: number;
  criticalCount: number;
};

export type CriticalStockRow = {
  id: string;
  name: string;
  unit: string;
  stockMilli: number;
  minStockMilli: number;
};

export type StockMovementRow = {
  id: string;
  type: 'sale' | 'return' | 'adjustment_in' | 'adjustment_out' | 'initial';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  reason: string | null;
  note: string | null;
  businessDate: string;
  createdAt: string;
};

export type AdjustmentReason =
  | 'restock'
  | 'rusak'
  | 'hilang'
  | 'koreksi'
  | 'stok opname'
  | 'lainnya';

export type BootstrapState = {
  onboardingCompleted: boolean;
  onboardingStep: 1 | 2 | 3;
  pinEnabled: boolean;
  checklistDismissed: boolean;
  profileName: string | null;
};

export type PinState = {
  enabled: boolean;
  hash: string | null;
  salt: string | null;
  iterations: number;
  algoVersion: number;
  failedAttempts: number;
  lockUntil: string | null;
};
```

Repository signatures minimum:

```ts
type Executor = AppDatabase | AppTransaction;

type NewProduct = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  sellPrice: number;
  costPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type UpdateProduct = Omit<
  NewProduct,
  'id' | 'stockMilli' | 'createdAt' | 'updatedAt'
>;

type NewStockMovement = {
  id: string;
  productId: string;
  type: 'initial' | 'adjustment_in' | 'adjustment_out';
  qtyChangeMilli: number;
  stockBeforeMilli: number;
  stockAfterMilli: number;
  referenceType: 'adjustment' | null;
  referenceId: string | null;
  reason: string;
  note: string | null;
  businessDate: string;
  createdAt: string;
};

findProductById(db: Executor, id: string): ProductListRow | null;
findProductBySku(db: Executor, sku: string): { id: string } | null;
listProducts(db: Executor, filters: ProductFilters, limit: number, offset?: number): ProductListRow[];
countProductHistory(db: Executor, productId: string): { transactions: number; returns: number; nonInitialMovements: number };
hasOnlyInitialMovements(db: Executor, productId: string): boolean;
insertProduct(tx: AppTransaction, input: NewProduct): void;
updateProduct(tx: AppTransaction, id: string, input: UpdateProduct): void;
deleteProduct(tx: AppTransaction, id: string): void;

listCategoriesWithCount(db: Executor, limit: number): Array<{ id: string; name: string; productCount: number }>;
countProductsInCategory(db: Executor, categoryId: string): number;

insertStockMovement(tx: AppTransaction, input: NewStockMovement): void;
listStockMovements(db: Executor, productId: string, limit: number, before?: string): StockMovementRow[];
listCriticalStock(db: Executor, limit: number): CriticalStockRow[];
listTrackedStockForValue(db: Executor): Array<{ stockMilli: number; costPrice: number }>;
```

### 6.5 Bootstrap dan Session

`useBootstrap()` membaca:

```ts
{
  onboardingCompleted: boolean;
  onboardingStep: 1 | 2 | 3;
  pinEnabled: boolean;
  checklistDismissed: boolean;
  profileName: string | null;
}
```

Urutan provider M1: `AppProviders` memasang `SessionProvider` di dalam `DatabaseProvider`, membungkus `RootNavigator`.

`src/stores/session-store.ts`:

```ts
type SessionState = {
  pinEnabled: boolean;
  isLocked: boolean;
  hasInitialized: boolean;
  backgroundedAt: number | null;
  hydrate: (input: { pinEnabled: boolean; onboardingCompleted: boolean }) => void;
  completeOnboarding: (pinEnabled: boolean) => void;
  unlock: () => void;
  lock: () => void;
  markBackgrounded: (at: number) => void;
  reset: () => void;
};
```

Aturan:

- `hydrate` hanya berjalan sekali per app session.
- Cold start dengan PIN aktif dan onboarding selesai → `isLocked=true`.
- Onboarding selesai dengan PIN → `isLocked=false`, `hasInitialized=true`.
- `SessionProvider` memasang `AppState` listener. Saat active, jika PIN aktif, onboarding selesai, dan background >=5 menit → `lock()`.
- Jangan lock saat onboarding.
- Lock/unlock tidak menyimpan PIN.

`RootNavigator` guard:

```text
DB loading / bootstrap loading → LoadingScreen
DB fatal → FatalErrorScreen
onboarding belum selesai → Stack(onboarding)
PIN aktif dan locked → Stack(kunci)
selain itu → Stack((tabs), produk, pengaturan, dev/ui)
```

Jangan render tabs di belakang layar kunci/onboarding. Deep link ke layar terproteksi saat locked tidak boleh membuka layar.

---

## 7. Navigation

Route baru:

| Route                 | Screen           |
| --------------------- | ---------------- |
| `/onboarding`         | Wizard 3 langkah |
| `/kunci`              | PIN lock         |
| `/produk`             | Daftar produk    |
| `/produk/baru`        | Form produk      |
| `/produk/[id]`        | Form edit        |
| `/produk/kategori`    | Kategori         |
| `/produk/[id]/stok`   | Penyesuaian stok |
| `/produk/[id]/mutasi` | Ledger stok      |
| `/pengaturan`         | Settings hub     |
| `/pengaturan/profil`  | Profil usaha     |
| `/pengaturan/pin`     | PIN              |
| `/pengaturan/tentang` | Tentang          |

Route file hanya re-export screen. Params divalidasi `id` UUID; invalid → `NotFound`/redirect.

`Lainnya` tab menjadi SettingsHubScreen dengan daftar:

- Profil Usaha
- PIN
- Tentang
- Reset Data
- Backup & Restore — disabled, label “Tersedia di M4”

---

## 8. UI dan Komponen

### 8.1 Komponen Baru

| Komponen        | Kontrak                                                                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `CurrencyInput` | `label`, `value: string`, `onChangeText`, `error`, `placeholder`, `testID`; prefix Rp, kanan, tabular, tinggi 56, hanya digit, format ribuan |
| `QuantityInput` | `label`, `value: string`, `onChangeText`, `unit`, `error`, `placeholder`; 48, koma/titik, max 3 desimal                                      |
| `SearchInput`   | `value`, `onChangeText`, `placeholder`, `onClear`, `testID`; Search 20, clear 44                                                             |
| `Select`        | `label`, `value`, `options`, `onChange`, `error`, `placeholder`; 48, bottom sheet, check pada pilihan aktif                                  |
| `SwitchRow`     | `label`, `description`, `value`, `onValueChange`, `disabled`; label kiri, switch kanan                                                       |
| `Chip`          | `label`, `selected`, `onPress`; visual 36, touch 44, selected primary                                                                        |
| `ListItem`      | `title`, `subtitle`, `value`, `leading`, `trailing`, `onPress`, `testID`; 48–72                                                              |
| `ConfirmDialog` | `title`, `body`, `confirmLabel`, `cancelLabel`, `destructive`, `requireText?`, `onConfirm`, `onCancel`                                       |
| `FormField`     | wrapper label/error untuk RHF Controller                                                                                                     |
| `ScrollScreen`  | Screen + ScrollView + keyboard handling; dipakai semua form                                                                                  |
| `PinKeypad`     | dots 16, tombol 64, backspace, error, countdown, `onSubmit`, `onForgot`                                                                      |

Domain components:

| Komponen           | Isi                                                                  |
| ------------------ | -------------------------------------------------------------------- |
| `ProductRow`       | nama, SKU/kategori, harga, stok, badge aktif/nonaktif/favorit/kritis |
| `CategoryRow`      | nama + jumlah produk + aksi edit/hapus                               |
| `StockMovementRow` | tipe, qty +/-, before → after, alasan, tanggal                       |
| `ChecklistCard`    | 2 item aktif + 2 item disabled M2/M4, tombol sembunyikan             |

Gunakan token M0. Jangan hardcode hex. Touch target >=44. Icon Lucide 24/20.

### 8.2 Layar Onboarding

- Tanpa tab bar.
- Progress 1/3, 2/3, 3/3.
- Step 1: nama usaha (Input, 1–100), tombol Lanjut.
- Step 2: jenis usaha (Select 6 opsi), Kembali/Lanjut.
- Step 3: toggle PIN; jika aktif, PIN dan konfirmasi 4–6 digit; tombol Selesai dan Lewati.
- Tombol utama 48, sticky bawah.
- Simpan step setelah lanjut.
- App ditutup → buka kembali di step terakhir.
- Error inline.
- Setelah selesai → Beranda + checklist.
- Jika PIN aktif, sesi tetap terbuka (D-06).

### 8.3 Layar PIN Lock

- Logo + nama usaha.
- Dots 4–6 sesuai panjang PIN? Jika PIN 4–6, dots tetap 6? Tampilkan 6 dots dengan 2 terakhir optional? Lebih sederhana: 6 dots, submit saat 4+ digit dan tombol buka; atau auto-submit pada panjang tidak diketahui. Karena PIN bisa 4–6, gunakan input keypad dengan tombol “Buka” setelah >=4 digit. Dots mengikuti jumlah digit (maks 6).
- Error “PIN salah”.
- Cooldown countdown 30 detik, keypad disabled.
- “Lupa PIN?” → dialog konfirmasi `HAPUS` → reset data. Restore disabled/hidden.
- Setelah unlock → Beranda.

### 8.4 Settings

- `SettingsHubScreen`: ListItem rows, versi app.
- `ProfileFormScreen`: nama, jenis usaha, alamat, telepon, footer; validasi; simpan; tombol disabled saat submit; konfirmasi form kotor.
- `PinSettingsScreen`: status PIN; aktifkan/ubah/nonaktifkan; wajib PIN lama untuk ubah/nonaktifkan; cooldown/error.
- `AboutScreen`: nama app, versi, schema version, jumlah migrasi.
- Reset Data: ConfirmDialog `HAPUS`; PIN jika aktif; warning; restore disabled.

### 8.5 Produk

- Header “Produk”, action tambah.
- Summary card: nilai stok + jumlah produk dilacak.
- Section stok kritis: max 5, badge warning/danger; tap → filter/edit.
- SearchInput + chip kategori + chip status (`Aktif`, `Nonaktif`, `Semua`) + chip `Stok kritis`.
- FlashList product rows; 50/page.
- Row: nama, SKU/kategori, harga jual, stok + satuan, badge aktif/nonaktif/favorit/kritis/negatif.
- Tap row → edit.
- Empty state → tambah produk.
- Form produk:
  - nama, SKU, kategori, harga jual, harga modal, satuan,
  - lacak stok, stok awal (create only), stok minimum,
  - favorit, aktif.
  - Edit: stok read-only + link “Sesuaikan stok” dan “Riwayat mutasi”.
  - `trackStock=false` menyembunyikan stok/min; nilai stok internal dipertahankan tetapi diabaikan laporan/stok kritis.
  - Create dengan `trackStock=false` tidak membuat mutasi `initial`.
  - Submit disabled saat submit.
  - Delete hanya tampil jika service `canDelete` true; ConfirmDialog.
- Kategori:
  - list nama + jumlah produk,
  - tambah/edit via sheet/dialog,
  - hapus dengan ConfirmDialog; `CATEGORY_IN_USE` inline/toast.
  - “Tanpa kategori” untuk produk null.

### 8.6 Inventaris

- Penyesuaian stok:
  - ringkasan produk + stok saat ini,
  - segmented Masuk/Keluar,
  - QuantityInput qty >0,
  - Select alasan (restock, rusak, hilang, koreksi, stok opname, lainnya),
  - catatan opsional max 200,
  - preview stok setelah + warning jika negatif,
  - simpan 48.
- Ledger:
  - list mutasi per produk, newest first, 50/page,
  - tipe, qty +/-, before → after, reason/reference, tanggal/waktu,
  - empty state.
- Stok kritis:
  - `is_active=1`, `track_stock=1`, `stock_milli <= min_stock_milli`,
  - urut stok terendah,
  - badge danger untuk negatif, warning untuk kritis.
- Nilai stok:
  - semua `track_stock=1` (aktif + nonaktif),
  - `round(stock_milli * cost_price / 1000)` per produk, jumlah,
  - read model async.

---

## 9. Epics dan Acceptance

### 9.1 M1-E1 — Full P0 Schema

Deliverable:

- schema lengkap, relations, indexes, constraints,
- migration M1,
- test migrasi kosong + M0,
- seed expense categories tetap 4,
- tidak ada tabel P1.

Acceptance:

- [ ] `npm run db:generate` sukses.
- [ ] `npm run db:check` sukses.
- [ ] Semua tabel PRD 13.2 ada.
- [ ] `products_sku_unique` dan `categories_name_unique` ada.
- [ ] Check constraint stok/mutasi valid.
- [ ] Migrasi dari M0 dengan data tidak merusak data.
- [ ] Migrasi idempotent.

### 9.2 M1-E2 — Onboarding dan Profil

Acceptance:

- [ ] Instalasi baru → onboarding, tidak bisa tabs.
- [ ] Step 1/2/3 tersimpan; app close lanjut step terakhir.
- [ ] Nama 1–100; business type wajib dari enum `retail`, `warung_kelontong`, `fnb`, `jasa`, `grosir`, `lainnya`.
- [ ] PIN opsional; konfirmasi dua kali.
- [ ] Selesai → Beranda + checklist.
- [ ] Profil tampil di header Beranda: judul header = nama usaha, fallback “Beranda”.
- [ ] Edit profil persist.
- [ ] Footer default “Terima kasih”.
- [ ] Checklist 2 aktif + 2 disabled; tombol sembunyikan persist.
- [ ] `AC-001` lulus.

### 9.3 M1-E3 — PIN dan Reset

Acceptance:

- [ ] PIN 4–6 digit, hash Base64, tidak plaintext.
- [ ] Cold start dengan PIN → kunci.
- [ ] Background >=5 menit → kunci.
- [ ] PIN benar → unlock.
- [ ] 5 salah → cooldown 30 detik.
- [ ] Ubah/nonaktifkan PIN butuh PIN lama.
- [ ] Lupa PIN → reset setelah `HAPUS`, tanpa PIN.
- [ ] Reset dari pengaturan butuh PIN.
- [ ] Restore hidden/disabled sampai M4.
- [ ] Penawaran backup sebelum reset (SET-014) ditunda ke M4, dengan warning eksplisit.
- [ ] “Backup membawa PIN” diuji di M4 saat backup tersedia.
- [ ] `AC-021`, `AC-022` lulus.

### 9.4 M1-E4 — Katalog

Acceptance:

- [ ] List produk + search debounce 200ms/filter; default status `Aktif`.
- [ ] Tambah produk stok 10 → produk tampil, mutasi initial.
- [ ] SKU `ABC` vs `abc` ditolak.
- [ ] Harga negatif ditolak.
- [ ] Edit harga tidak mengubah histori.
- [ ] Stok edit read-only.
- [ ] Nonaktif/aktif.
- [ ] Favorit; tampil di kasir diuji M2.
- [ ] Hard delete hanya jika hanya initial.
- [ ] Produk dengan transaksi/mutasi adjustment tidak bisa hard delete.
- [ ] Kategori CRUD, unique NOCASE, count semua status, tidak bisa hapus jika dipakai.
- [ ] `AC-002`, `AC-027`, `AC-028` lulus (AC-027 diverifikasi lewat query aktif; kasir M2).
- [ ] Empty/loading/error state.

### 9.5 M1-E5 — Inventaris

Acceptance:

- [ ] Stok awal create → `initial`.
- [ ] Adjustment masuk/keluar + ledger.
- [ ] Qty >0, alasan valid, note max 200.
- [ ] Ledger before/change/after konsisten.
- [ ] Stok kritis aktif + track stock.
- [ ] Nilai stok semua tracked.
- [ ] Stok negatif warning, bukan error.
- [ ] Produk track_stock=false tidak muncul di stok kritis/nilai.
- [ ] Riwayat mutasi per produk.
- [ ] Adjustment tidak mengubah cost.
- [ ] Restock hanya menambah stok; pencatatan pengeluaran restock tetap M3 (INV-014).
- [ ] Mutasi `sale` dan `return` baru diuji M2; schema dan constraint sudah siap.

### 9.6 M1-E6 — Query Layer

Acceptance:

- [ ] Query key catalog ada di `query-keys.ts`.
- [ ] Setelah create/update/delete produk, list/summary/critical refresh.
- [ ] Setelah adjustment, detail/list/summary/critical/ledger refresh.
- [ ] Setelah kategori berubah, kategori + produk refresh.
- [ ] Setelah onboarding/profil/PIN, settings refresh.
- [ ] Tidak ada query key manual di komponen.
- [ ] `unwrapResult` dipakai.
- [ ] Loading/error/empty.
- [ ] Refresh kasir setelah produk berubah ditunda ke M2 karena kasir belum ada.

### 9.7 M1-E7 — Test

- Unit: money, qty, SKU, stock, PIN crypto, Base64, date.
- DB: migrasi kosong/M0, product repo, category repo, stock adjustment, rollback, constraints.
- Component: product form, category form, stock adjustment, onboarding, PIN keypad.
- Maestro: onboarding, tambah produk, adjustment, PIN lock/unlock.
- `npm run check`.
- `expo-doctor`.
- CI hijau.

---

## 10. Test Plan

### 10.1 Unit

| File               | Kasus                                                               |
| ------------------ | ------------------------------------------------------------------- |
| `money.test.ts`    | integer, roundHalfUp, percent, format, parse, negative reject       |
| `quantity.test.ts` | 0,5; 1,5; 3 desimal; koma/titik; reject 4 desimal; multiply         |
| `sku.test.ts`      | trim, empty null, max 50, case preserved                            |
| `stock.test.ts`    | low stock, negative, value, after                                   |
| `pin.test.ts`      | hash deterministik dengan salt tetap, verify, constant-time, format |
| `base64.test.ts`   | round-trip                                                          |
| `date.test.ts`     | business date Asia/Jakarta                                          |

### 10.2 DB

- Migrasi kosong.
- Migrasi M0 + data.
- SKU duplicate NOCASE.
- Category duplicate NOCASE.
- Delete category in use.
- Delete product with history.
- Delete product with only initial.
- Create product + initial movement atomic.
- Adjust stock + ledger atomic; forced failure rollback.
- Stock negative allowed.
- PIN settings persist.
- Reset data via test helper? `DatabaseProvider` uses expo-sqlite, not Node; test reset file deletion separately with mock? Keep manual device test.

### 10.3 Component

- Product form validation/error/disabled.
- Category form.
- Stock adjustment preview/warning.
- Onboarding step persistence/validation.
- PIN keypad cooldown.

### 10.4 Maestro

`e2e/maestro/onboarding.yaml`:

```yaml
appId: com.ravika.pos
---
- launchApp:
    clearState: true
- assertVisible: "Nama usaha"
- inputText: "Toko RAVIKA"
- tapOn: "Lanjut"
- tapOn: "Retail"
- tapOn: "Lanjut"
- tapOn: "Lewati PIN"
- assertVisible: "Beranda"
- assertVisible: "Tambah Produk"
```

`e2e/maestro/product.yaml`:

```yaml
appId: com.ravika.pos
---
- launchApp:
    clearState: true
# onboarding...
- tapOn: "Produk"
- tapOn: "Tambah Produk"
- inputText: "Gula Pasir"
- inputText: "15000"
- inputText: "10"
- tapOn: "Simpan"
- assertVisible: "Gula Pasir"
- assertVisible: "Rp15.000"
```

`e2e/maestro/pin.yaml`: onboarding dengan PIN, force stop/start, assert kunci, wrong PIN, correct PIN.

Gunakan testID stabil, bukan teks yang mudah berubah, untuk flow final.

TestID minimum:

```text
onboarding.name.input
onboarding.business-type.select
onboarding.next.button
onboarding.pin.input
onboarding.pin-confirm.input
onboarding.skip.button
onboarding.finish.button

product.list.add
product.form.name
product.form.sku
product.form.sell-price
product.form.cost-price
product.form.unit
product.form.track-stock
product.form.stock-initial
product.form.min-stock
product.form.favorite
product.form.active
product.form.save
product.row.<id>

category.list.add
category.form.name
category.form.save
category.row.<id>

stock.adjust.direction-in
stock.adjust.direction-out
stock.adjust.qty
stock.adjust.reason
stock.adjust.note
stock.adjust.save
stock.movements.row.<id>

pin.keypad.<digit>
pin.backspace
pin.submit
pin.forgot
pin.lock.countdown

settings.profile.row
settings.pin.row
settings.about.row
settings.reset.row
```

---

## 11. Docs yang Wajib Diperbarui

- `docs/PRD.md`: PROD-015 exception, INV-005 note.
- `docs/ARCHITECTURE.md`: jika ada error code/table/index baru.
- `docs/DESIGN_SYSTEM.md`: komponen baru masuk gallery/inventory.
- `docs/ROADMAP.md`: status M1 In Progress/In Review/Done.
- `docs/specifications/M1-CATALOG-INVENTORY.md`: dokumen ini.
- `/dev/ui`: tambah CurrencyInput, QuantityInput, Select, SwitchRow, Chip, ConfirmDialog, PinKeypad, ProductRow, StockMovementRow.
- `AGENTS.md`: current state setelah M1 selesai.
- `README` tidak wajib.

---

## 12. Exit Gate M1

- [ ] Onboarding selesai dan persist.
- [ ] PIN lock/unlock/cooldown.
- [ ] Tambah/edit/nonaktif produk.
- [ ] Kategori CRUD dengan aturan hapus.
- [ ] Stok awal dan penyesuaian.
- [ ] Ledger stok konsisten.
- [ ] Stok kritis tampil.
- [ ] Light/dark lulus.
- [ ] Font scale 1.3 lulus.
- [ ] `npm run check` lulus.
- [ ] Demo produk + stok di device.
- [ ] Tidak ada fitur kasir/transaksi.
- [ ] CI hijau.
- [ ] `expo-doctor` lulus.
- [ ] Maestro M1 lulus.
- [ ] PRD/ARCH/ROADMAP diperbarui.

---

## 12.1 Review Focus

Input/kondisi yang tidak tercakup test task tunggal dan paling mungkin merusak:

1. Qty desimal `0,001` sampai `999999,999`, koma/titik, dan pembulatan `multiplyMoneyByQty`.
2. Stok negatif setelah adjustment keluar; ledger before/after harus tetap konsisten.
3. SKU/kategori duplikat beda huruf dan spasi; race dua submit cepat.
4. PIN cooldown yang bertahan setelah app restart; lock state tidak boleh hilang.
5. Onboarding ditutup di tengah step; step terakhir harus resume tanpa mengulang.
6. Reset data saat query cache masih memegang ID lama; cache harus clear dan DB baru dipakai.
7. Hard delete produk yang hanya punya `initial`; FK dan ledger harus bersih.

## 13. Risiko M1

| Risiko                     | Mitigasi                                                   |
| -------------------------- | ---------------------------------------------------------- |
| Full schema menambah waktu | Schema dulu, test migrasi, UI setelahnya                   |
| PIN PBKDF2 memblokir UI    | Hash di luar transaksi; loading state                      |
| Reset data merusak DB      | Tutup client, deleteDatabaseAsync, initialize, test device |
| Hard delete produk         | Hanya initial; test transaksi/retur/mutasi                 |
| Stok negatif               | Warning, bukan error; test                                 |
| Query cache stale          | Invalidation matrix + test                                 |
| Onboarding step hilang     | Simpan setiap langkah; test force close                    |
| Dark mode form             | Cek tiap layar                                             |
| Keyboard menutup input     | ScrollScreen/KeyboardAvoidingView; cek font 1.3            |
| Data 10k produk            | Index, limit 50, FlashList; perf penuh M4                  |

---

## 14. Handoff M1

```text
Milestone: M1 Catalog & Inventory
Status: Done — automated, device, and CI gates pass
Epic selesai: M1-E1..E7 implemented
Test: 22 suites / 107 tests; npm run check; expo-doctor 21/21; expo export Android; CI 47238184830
Device: Pixel_7 Android 17 (3 GB), release APK 0.2.0 versionCode 2, allowBackup=false
Build ID: local release APK from HEAD 9039a0c (x86_64); EAS preview canceled after version bump
Schema version: 4 migrations (0002 M1 schema, 0003 custom indexes)
Maestro: onboarding, product, pin, filter, settings, smoke, settings-reset, lock-screen-reset passed
UI check: light/dark and font scale 1.3 on device
Risiko: query LIKE untuk 10k produk diukur di M4; read model stok masih sync
Next: M2 POS & Returns
```

---

## 15. Yang Tidak Boleh Dilakukan di M1

- Membuat kasir, cart, checkout, transaksi, retur, struk.
- Membuat laporan, dashboard angka, pengeluaran, tutup buku.
- Backup/restore file.
- Barcode, kamera, printer.
- Cloud, QRIS, multi-user, multi-outlet.
- Menambah tabel P1.
- Memakai `drizzle-kit push`.
- Menyimpan PIN plaintext.
- Menampilkan stok sebagai float.
- Menghapus produk yang punya transaksi/retur/adjustment.
- Menaruh SQL/Drizzle di komponen/route.
- Memakai `Alert.alert` untuk konfirmasi utama.

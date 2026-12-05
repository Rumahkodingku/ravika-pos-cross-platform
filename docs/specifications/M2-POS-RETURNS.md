# SPESIFIKASI TEKNIS — M2 POS & RETURNS

| Field             | Nilai                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Nama Dokumen      | Spesifikasi Teknis M2 — POS & Returns                                                                 |
| Versi             | 1.0                                                                                                   |
| Status            | Implemented — M2 Done                                                                                 |
| Tanggal           | 4 Desember 2026                                                                                       |
| Milestone         | M2 POS & Returns                                                                                      |
| Target Rilis      | v0.3 POS                                                                                              |
| Dokumen Acuan     | `docs/PRD.md` v1.0, `docs/ARCHITECTURE.md` v1.0, `docs/DESIGN_SYSTEM.md` v1.0, `docs/ROADMAP.md` v1.0 |
| Dependency        | M1 Done                                                                                               |
| Package Android   | `com.ravika.pos`                                                                                      |
| Versi Aplikasi M2 | `0.3.0` (`versionCode` 3)                                                                             |

---

## 0. Tujuan Dokumen

Dokumen ini mengubah epic M2 di `docs/ROADMAP.md` menjadi spesifikasi teknis yang bisa dieksekusi tanpa keputusan produk terbuka. Fokus M2:

- grid produk kasir, search, filter kategori, favorit,
- keranjang dengan qty desimal,
- checkout tunai, QRIS, transfer, diskon transaksi,
- struk penjualan PNG dan teks,
- riwayat transaksi dan detail,
- retur sebagian/penuh, refund, struk retur,
- atomicity checkout/retur, test, dan demo device.

M2 **tidak** mengimplementasikan laporan, dashboard angka, pengeluaran, tutup buku, backup/restore file, atau fitur P1.

### 0.1 Keputusan yang Dikunci

| #    | Topik                       | Keputusan                                                                                                                                   | Konsekuensi                                                         |
| ---- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| D-01 | Lokasi riwayat transaksi    | Route daftar `/transaksi`. Entry row “Riwayat Transaksi” di tab Lainnya dan ikon riwayat di header Kasir. Tab Laporan tetap placeholder M3. | PRD 9.1 terpenuhi; M3 nanti menambah `/laporan/transaksi` terpisah. |
| D-02 | Filter tanggal riwayat      | Preset saja: Hari ini, 7 hari, 30 hari, Semua. Tidak ada date picker atau rentang custom di M2.                                             | Rentang custom masuk M3 bersama laporan.                            |
| D-03 | Alasan retur                | Satu field opsional maksimal 200 karakter disimpan ke `returns.reason`. `returns.note` selalu null di M2.                                   | Sesuai RET-011 dan schema yang sudah ada.                           |
| D-04 | Nominal item di struk       | Baris item menampilkan qty × harga satuan sebelum diskon. Diskon transaksi tampil satu baris agregat.                                       | Sesuai POS-024; porsi diskon per item tetap terlihat di detail.     |
| D-05 | Checklist transaksi pertama | Item menjadi link aktif ke Kasir. Tidak ada status selesai otomatis.                                                                        | Konsisten dengan checklist M1; M3 dashboard akan merombak Beranda.  |
| D-06 | Qty awal tap produk         | 1 satuan = 1000 milli. Tap produk yang sama menambah 1000 milli. Qty desimal diubah manual di keranjang.                                    | Cepat untuk pcs maupun kg.                                          |
| D-07 | Konfirmasi non-tunai        | Tanpa checkbox. Tombol simpan berubah menjadi “Konfirmasi Lunas” saat metode QRIS/transfer.                                                 | PRD BR-011 tetap manual, tanpa langkah ganda.                       |
| D-08 | Input uang tunai            | `CashKeypad` 3×4 + quick amount. Tidak memakai keyboard native untuk nominal tunai.                                                         | Mengikuti DESIGN_SYSTEM 7.18, menghindari keyboard menutup sheet.   |
| D-09 | Double submit               | Guard `useRef` + tombol disabled saat mutation pending. Tidak menambah kolom idempotency atau migration.                                    | AC-023 dicek di UI; service tetap menulis satu transaksi per call.  |
| D-10 | Route struk                 | Struk penjualan `/kasir/struk/[id]`; struk retur `/retur/[id]/struk`.                                                                       | Route eksplisit, params mudah divalidasi.                           |
| D-11 | Snapshot item               | Nama, SKU, satuan, dan harga jual berasal dari snapshot cart. Harga modal diambil dari produk saat checkout disimpan.                       | BR-041 dan BR-018 terpenuhi.                                        |
| D-12 | Nomor dokumen               | `TRX-YYYYMMDD-NNNN` dan `RET-YYYYMMDD-NNNN`, urut per hari, minimal 4 digit. Sequence dihitung di dalam transaksi database.                 | Unik per tabel; rollback tidak menyisakan nomor.                    |
| D-13 | Schema M2                   | Tidak ada tabel/kolom baru. Schema M1 sudah lengkap. Tidak ada migration.                                                                   | Cukup extend service dan query layer.                               |
| D-14 | Versi aplikasi              | `0.3.0`, `versionCode` 3.                                                                                                                   | Versi M2 sesuai ROADMAP v0.3.                                       |
| D-15 | Dependency baru             | Tidak ada. `@gorhom/bottom-sheet`, `react-native-view-shot`, `expo-sharing`, FlashList sudah terpasang.                                     | Tidak perlu ADR dependency.                                         |

### 0.2 Amandemen Dokumen yang Wajib

M2 WAJIB memperbarui dokumen berikut saat implementasi:

1. **PRD**: catatan bahwa alasan retur disimpan di `returns.reason`; catatan bahwa baris item struk memakai nilai sebelum diskon dan diskon tampil agregat.
2. **ARCHITECTURE**: route `/transaksi`, `/kasir/struk/[id]`, `/retur/[id]/struk`; query key M2; kontrak `applySaleStock`/`applyReturnStock`; error code `TRANSACTION_NOT_FOUND` dan `RETURN_NOT_FOUND`; komponen receipt.
3. **DESIGN_SYSTEM**: komponen M2 yang dipakai (`CashKeypad`, `CartLine`, `CartSummaryBar`, `PaymentMethodCard`, `ReceiptTemplate`, `TransactionRow`) masuk gallery.
4. **ROADMAP**: status M2 In Progress/In Review/Done.
5. **AGENTS.md**: state setelah M2 selesai.

---

## 1. Ruang Lingkup

### 1.1 Termasuk

- Grid produk aktif 2 kolom, search debounce 200 ms, filter kategori.
- Favorit diurutkan di atas grid dan ditandai bintang.
- Keranjang: tambah, merge qty, edit qty desimal, hapus item, kosongkan, diskon transaksi.
- Checkout tunai dengan kembalian, QRIS/transfer dengan konfirmasi lunas.
- Nomor transaksi, item snapshot, HPP snapshot, ledger stok keluar.
- Peringatan stok negatif tanpa blokir.
- Struk penjualan: preview, PNG 720 px, teks, share sheet.
- Riwayat transaksi: filter tanggal/metode/status, search nomor, keyset pagination.
- Detail transaksi: item, diskon per item, pembayaran, status, daftar retur, struk ulang.
- Retur sebagian/penuh: pilih item, qty, refund, COGS refund, ledger stok masuk, status transaksi.
- Struk retur PNG/teks.
- Query key, hook, invalidasi, Zustand cart, reset cart saat reset data.
- Unit, DB, component, Maestro test.
- Light/dark, font scale 1.3, a11y.

### 1.2 Tidak Termasuk

- Laporan 5 inti, dashboard angka, grafik, export.
- Pengeluaran, tutup buku.
- Backup/restore file `.ravika`.
- Barcode/kamera, printer, park sale, split payment, diskon item, catatan item.
- Customer/supplier, pajak, multi-user, multi-outlet.
- Edit/hapus transaksi.
- Persistensi cart lintas force close.
- P1/P2/P3.

### 1.3 Dependency M1 yang Dipakai

- Schema `transactions`, `transaction_items`, `returns`, `return_items`, `stock_movements`, `products`, `business_profile`.
- `runInTransaction`, `AppDeps`, `Result`, `ValidationError`, `ConflictError`, `NotFoundError`.
- `money.ts`, `quantity.ts`, `date.ts`, `formatIDR`, `formatQty`.
- `useBusinessProfile` tidak diimpor lintas feature; sales membaca profil lewat repository sendiri.
- `ConfirmDialog`, `Sheet` baru, `QuantityInput`, `CurrencyInput`, `Chip`, `Badge`, `SearchInput`.
- FlashList, Gorhom BottomSheet, view-shot, expo-sharing.
- Jest dua project, better-sqlite3, Maestro.
- `/dev/ui`.

---

## 2. Struktur Target M2

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── kasir.tsx                    # PosScreen
│   │   └── lainnya.tsx                 # SettingsHub + Riwayat row
│   ├── transaksi.tsx                    # TransactionHistoryScreen
│   ├── transaksi/
│   │   ├── [id].tsx                    # TransactionDetailScreen
│   │   └── [id]/
│   │       └── retur.tsx               # ReturnScreen
│   ├── kasir/
│   │   └── struk/[id].tsx              # SaleReceiptScreen
│   └── retur/
│       └── [id]/
│           └── struk.tsx               # ReturnReceiptScreen
├── features/
│   └── sales/
│       ├── components/
│       │   ├── pos-product-card.tsx
│       │   ├── cart-line.tsx
│       │   ├── cart-summary-bar.tsx
│       │   ├── cash-keypad.tsx
│       │   ├── payment-method-card.tsx
│       │   ├── transaction-row.tsx
│       │   ├── return-line.tsx
│       │   ├── receipt-template.tsx
│       │   └── receipt-screen-shell.tsx
│       ├── domain/
│       │   ├── cart.ts
│       │   ├── return.ts
│       │   ├── document-number.ts
│       │   └── receipt-text.ts
│       ├── hooks/
│       │   ├── use-pos-products.ts
│       │   ├── use-checkout.ts
│       │   ├── use-transactions.ts
│       │   ├── use-return.ts
│       │   └── use-receipt.ts
│       ├── repositories/
│       │   ├── pos-product.repository.ts
│       │   ├── transaction.repository.ts
│       │   ├── return.repository.ts
│       │   └── receipt.repository.ts
│       ├── schemas/
│       │   ├── checkout.schema.ts
│       │   └── return.schema.ts
│       ├── screens/
│       │   ├── pos-screen.tsx
│       │   ├── cart-sheet.tsx
│       │   ├── payment-sheet.tsx
│       │   ├── transaction-history-screen.tsx
│       │   ├── transaction-detail-screen.tsx
│       │   ├── return-screen.tsx
│       │   ├── sale-receipt-screen.tsx
│       │   └── return-receipt-screen.tsx
│       ├── services/
│       │   ├── checkout.service.ts
│       │   ├── transaction-query.service.ts
│       │   ├── return.service.ts
│       │   └── receipt.service.ts
│       ├── types.ts
│       └── index.ts
├── stores/
│   └── cart-store.ts
└── ui/
    └── components/
        └── sheet.tsx                    # wrapper RN Modal slide sheet
```

Feature `inventory` ditambah:

```text
src/features/inventory/services/sales-stock.service.ts
```

Route hanya re-export screen. Tidak ada SQL/service di route.

---

## 3. Schema dan Data

### 3.1 Tidak Ada Migration M2

Semua tabel yang dibutuhkan sudah dibuat di M1:

- `transactions`
- `transaction_items`
- `returns`
- `return_items`
- `stock_movements`
- `products`
- `business_profile`

Verifikasi yang wajib:

- `transactions.number` unique.
- `returns.number` unique.
- `transaction_items.returned_qty_milli <= qty_milli`.
- `transaction_items.refunded_amount <= line_total`.
- `transaction_items.refunded_cost <= line_cost`.
- `stock_movements.stock_after_milli = stock_before_milli + qty_change_milli`.
- `stock_movements.type` menerima `sale` dan `return`.
- `stock_movements.reference_type` menerima `transaction` dan `return`.
- Index `(business_date, created_at)`, `payment_method`, `status`, `transaction_items.transaction_id`, `returns.transaction_id` ada.

Jika ada perubahan schema di luar dokumen ini, migration baru wajib dan spec dianggap berubah.

### 3.2 Nomor Dokumen

Format:

```text
TRX-YYYYMMDD-NNNN
RET-YYYYMMDD-NNNN
```

Aturan:

- `YYYYMMDD` dari `business_date` lokal, bukan UTC.
- `NNNN` minimal 4 digit; sequence berikutnya boleh 5 digit jika sudah melewati 9999.
- Sequence dihitung dari nomor terbesar dengan prefix dan tanggal yang sama.
- Nomor dibuat di dalam transaksi database.
- Jika transaksi gagal, nomor tidak tersimpan dan boleh dipakai lagi.
- Sequence tidak disimpan di tabel terpisah.

Fungsi pure:

```ts
formatDocumentNumber(prefix: 'TRX' | 'RET', dateKey: string, sequence: number): string;
nextSequenceFromNumber(lastNumber: string | null, prefix: 'TRX' | 'RET', dateKey: string): number;
```

### 3.3 Ledger Stok M2

`stock_movements` yang dibuat:

| Aksi     | type     | qty change  | reference_type | reference_id   | reason            |
| -------- | -------- | ----------- | -------------- | -------------- | ----------------- |
| Checkout | `sale`   | `-qtyMilli` | `transaction`  | transaction id | `Penjualan`       |
| Retur    | `return` | `+qtyMilli` | `return`       | return id      | `Retur penjualan` |

Aturan:

- Hanya produk `track_stock = true` yang mendapat mutasi.
- Produk `track_stock = false` tidak mendapat mutasi dan stoknya tidak berubah.
- `stock_before_milli` dan `stock_after_milli` diambil/dihitung dari nilai produk saat baris diproses.
- `products.updated_at` diperbarui saat stok berubah.
- Stok boleh negatif.
- Satu transaksi/retur dengan produk yang sama hanya boleh punya satu baris. Cart wajib merge berdasarkan `productId`.

---

## 4. Domain Layer

Semua domain pure: tanpa React, Drizzle, file system, atau I/O.

### 4.1 Tipe Cart

`src/features/sales/types.ts`:

```ts
export type PaymentMethod = 'cash' | 'qris' | 'transfer';
export type TransactionStatus = 'paid' | 'partially_returned' | 'fully_returned';

export type DiscountInput = {
  type: 'nominal' | 'percent';
  value: number;
};

export type CartLine = {
  productId: string;
  name: string;
  sku: string | null;
  unit: string;
  unitPrice: Rupiah;
  qtyMilli: QtyMilli;
  trackStock: boolean;
  stockAtAddMilli: number;
};

export type CartTotals = {
  subtotal: Rupiah;
  discountAmount: Rupiah;
  total: Rupiah;
  shares: Map<string, Rupiah>;
};
```

### 4.2 Perhitungan Cart

`src/features/sales/domain/cart.ts`:

```ts
calculateLineSubtotal(line: CartLine): Rupiah;
calculateSubtotal(lines: CartLine[]): Rupiah;
validateDiscount(subtotal: Rupiah, discount: DiscountInput | null): Result<Rupiah>;
allocateDiscount(lines: CartLine[], discountAmount: Rupiah): Map<string, Rupiah>;
calculateCart(lines: CartLine[], discount: DiscountInput | null): Result<CartTotals>;
validateCashPayment(total: Rupiah, cashReceived: number): Result<{ change: Rupiah }>;
```

Aturan:

- `calculateLineSubtotal` = `multiplyMoneyByQty(unitPrice, qtyMilli)`.
- Diskon nominal `0..subtotal`; diskon persen integer `1..100`.
- `null` berarti tanpa diskon; `discountType=null`, `discountValue=0`, `discountAmount=0`.
- Nominal 0 dinormalisasi menjadi tanpa diskon agar struk tidak menampilkan “Diskon Rp0”.
- Diskon persen dihitung `roundHalfUp(subtotal × value / 100)`.
- Diskon tidak boleh membuat total negatif.
- `subtotal = 0` hanya boleh dengan diskon 0.
- Total = subtotal - discountAmount.
- `shares` berisi alokasi diskon per `productId`, jumlahnya tepat sama dengan discountAmount.
- Tanpa diskon, `shares` berisi map kosong; checkout memakai `shares.get(productId) ?? 0`.

### 4.3 Alokasi Diskon BR-009

Pseudocode wajib:

```text
if discountAmount == 0 or lines empty: semua share 0
if subtotal == 0: discountAmount harus 0

shares[i] = floor(discountAmount * lineSubtotal[i] / subtotal)
remainder = discountAmount - sum(shares)

index = lines.length - 1
while remainder > 0:
  capacity = lineSubtotal[index] - shares[index]
  if capacity > 0:
    add = min(capacity, 1)
    shares[index] += add
    remainder -= add
  index = (index - 1 + lines.length) % lines.length
```

Aturan:

- Iterasi mulai item terakhir, berputar ke belakang.
- Item yang sudah penuh dilewati.
- Alokasi deterministik berdasarkan urutan lines.
- Jangan memakai float untuk nilai tersimpan.
- Test wajib untuk 1 item, 2 item, 3 item, diskon 1 rupiah, diskon = subtotal, dan item gratis.

### 4.4 Validasi Pembayaran

`validateCashPayment(total, cashReceived)`:

- `cashReceived` integer >= 0.
- `cashReceived >= total`; jika kurang → `CASH_INSUFFICIENT`.
- kembalian = `cashReceived - total`.
- Untuk total 0, uang diterima 0 valid.

Non-tunai:

- `cashReceived = null`, `changeAmount = 0`.
- Tidak ada kembalian.
- Konfirmasi lunas adalah aksi UI; service hanya memvalidasi method.

### 4.5 Retur

`src/features/sales/domain/return.ts`:

```ts
export type ReturnableItem = {
  transactionItemId: string;
  productId: string | null;
  qtyMilli: number;
  lineTotal: number;
  lineCost: number;
  returnedQtyMilli: number;
  refundedAmount: number;
  refundedCost: number;
};

remainingReturnableQty(item: ReturnableItem): number;
remainingRefundableAmount(item: ReturnableItem): number;
remainingRefundableCost(item: ReturnableItem): number;
calculateReturnRefund(item: ReturnableItem, qtyMilli: number): Result<number>;
calculateReturnCost(item: ReturnableItem, qtyMilli: number): Result<number>;
isFullyReturned(items: ReturnableItem[]): boolean;
```

Aturan refund:

1. `remainingQty = qtyMilli - returnedQtyMilli`.
2. `remainingRefundable = lineTotal - refundedAmount`.
3. Qty retur harus `> 0` dan `<= remainingQty`.
4. Jika `qtyRetur == remainingQty`, refund = `remainingRefundable` persis.
5. Selain itu refund = `min(remainingRefundable, roundHalfUp(lineTotal × qtyRetur / qtyMilli))`.
6. COGS refund memakai aturan yang sama terhadap `lineCost` dan `refundedCost`.
7. Refund item terakhir tidak boleh menyisakan selisih pembulatan.
8. Refund tidak boleh melebihi remaining.

Status:

- `fully_returned` jika seluruh item memenuhi `returnedQtyMilli == qtyMilli`.
- `partially_returned` jika ada qty retur dan belum full.
- `paid` jika belum ada retur.

### 4.6 Nomor dan Tanggal

`src/core/domain/date.ts` ditambah:

```ts
businessDateDaysAgo(clock: Clock, days: number): BusinessDate;
dateKeyFromBusinessDate(date: BusinessDate): string; // YYYYMMDD
```

`src/features/sales/domain/document-number.ts`:

```ts
formatDocumentNumber(prefix, dateKey, sequence): string;
nextSequenceFromNumber(lastNumber, prefix, dateKey): number;
```

Test:

- `TRX-20261203-0001`.
- Sequence 9999 → 10000.
- Nomor prefix/tanggal lain tidak dihitung.
- Nomor null → 1.

### 4.7 Teks Struk

`src/features/sales/domain/receipt-text.ts`:

```ts
buildSaleReceiptText(data: SaleReceiptData): string;
buildReturnReceiptText(data: ReturnReceiptData): string;
```

Aturan:

- Uang `formatIDR`; qty `formatQty`.
- Tidak menampilkan harga modal.
- Baris item: qty × harga satuan = subtotal baris (sebelum diskon).
- Diskon transaksi satu baris agregat.
- Tunai: uang diterima dan kembalian.
- Non-tunai: metode saja.
- Header memakai profil saat ini.
- Footer memakai profil saat ini.
- Nomor dan tanggal jelas.
- Test snapshot teks deterministic.

---

## 5. Data Access dan Service

### 5.1 Kontrak `sales → inventory`

`src/features/inventory/services/sales-stock.service.ts`:

```ts
export type SaleStockItem = {
  productId: string;
  qtyMilli: number;
  movementId: string;
};

export type ReturnStockItem = {
  productId: string;
  qtyMilli: number;
  movementId: string;
};

export function applySaleStock(
  tx: AppTransaction,
  input: {
    items: SaleStockItem[];
    transactionId: string;
    businessDate: BusinessDate;
    createdAt: string;
  },
): Result<void>;

export function applyReturnStock(
  tx: AppTransaction,
  input: {
    items: ReturnStockItem[];
    returnId: string;
    businessDate: BusinessDate;
    createdAt: string;
  },
): Result<void>;
```

Aturan:

- Baca produk di dalam transaksi.
- Produk tidak ditemukan → `PRODUCT_NOT_FOUND`; rollback.
- `trackStock=false` → skip mutasi.
- Update `products.stock_milli` dan `updated_at`.
- Insert `stock_movements` dengan tipe/reference di Bagian 3.3.
- Tidak membuka transaksi sendiri.
- Tidak memanggil `touchDataChanged`; sales yang memanggil sekali per checkout/retur.
- Ekspor dari `features/inventory/index.ts`.
- `db/stock-ledger.ts` dan `NewStockMovement` diperluas ke `sale` dan `return`.

### 5.2 Repository Sales

`pos-product.repository.ts`:

```ts
listPosProducts(db, filters, limit, offset): PosProduct[];
listPosCategories(db, limit): { id; name }[];
```

- Hanya `is_active = 1`.
- Search nama/SKU, escape `%` dan `_`.
- Filter kategori.
- Urut `is_favorite DESC, name ASC`.
- Pilih kolom minimal; tanpa `cost_price`.
- Limit 50.

`transaction.repository.ts`:

```ts
findProductsForCheckout(tx, productIds): CheckoutProduct[];
nextTransactionNumber(tx, businessDate): string;
insertTransaction(tx, row): void;
insertTransactionItems(tx, rows): void;
listTransactions(db, filters, limit, cursor?): TransactionListRow[];
findTransactionDetail(db, id): TransactionDetail | null;
```

`CheckoutProduct`: id, name, sku, unit, costPrice, isActive, trackStock, stockMilli.

`return.repository.ts`:

```ts
findTransactionForReturn(tx, transactionId): TransactionForReturn | null;
nextReturnNumber(tx, businessDate): string;
insertReturn(tx, row): void;
insertReturnItems(tx, rows): void;
incrementTransactionItemReturns(tx, itemId, qtyMilli, refund, costRefund): void;
updateTransactionStatus(tx, transactionId, status): void;
listReturnsByTransaction(db, transactionId): ReturnSummary[];
findReturnDetail(db, returnId): ReturnDetail | null;
```

`receipt.repository.ts`:

```ts
getReceiptProfile(db): ReceiptProfile | null;
findSaleReceipt(db, transactionId): SaleReceiptData | null;
findReturnReceipt(db, returnId): ReturnReceiptData | null;
```

Sales membaca `business_profile` lewat repository ini; tidak mengimpor fitur system.

### 5.3 Checkout Service

`src/features/sales/services/checkout.service.ts`:

```ts
export type CheckoutInput = {
  lines: Array<{
    productId: string;
    name: string;
    sku: string | null;
    unit: string;
    unitPrice: number;
    qtyMilli: number;
    trackStock: boolean;
    stockAtAddMilli: number;
  }>;
  discount: DiscountInput | null;
  payment: {
    method: PaymentMethod;
    cashReceived: number | null;
  };
};

export type CheckoutResult = {
  transactionId: string;
  number: string;
  total: number;
  changeAmount: number;
};

export function checkout(deps: AppDeps, input: CheckoutInput): Result<CheckoutResult>;
```

Urutan:

1. Validasi Zod: minimal 1 line; `name` 1–100; `sku` max 50/null; `unit` 1–20; `unitPrice` integer >= 0; `qtyMilli` integer > 0; method valid; `cashReceived` nullable integer >= 0.
2. Jika lines kosong → `CART_EMPTY`.
3. `runInTransaction`.
4. Baca semua produk dengan `findProductsForCheckout`.
5. Produk hilang → `PRODUCT_NOT_FOUND`; nonaktif → `PRODUCT_INACTIVE`.
6. Hitung subtotal, diskon, total, shares dengan domain cart.
7. Diskon melebihi subtotal → `DISCOUNT_EXCEEDED`.
8. Validasi pembayaran; cash kurang → `CASH_INSUFFICIENT`.
9. Ambil nomor `TRX`.
10. Generate id transaksi, id item, id movement.
11. Insert `transactions`:
    - `discountType`/`discountValue` null/0 jika tanpa diskon,
    - `discountAmount`, `total`, `paymentMethod`, `cashReceived`, `changeAmount`,
    - `costTotal`, `status='paid'`, `itemCount=lines.length`,
    - `businessDate`, `createdAt`.
12. Insert `transaction_items`:
    - snapshot nama/SKU/satuan dari input cart,
    - `unitPrice` dari cart,
    - `lineSubtotal = round(unitPrice × qty / 1000)`,
    - `discountShare` dari shares,
    - `lineTotal = lineSubtotal - discountShare`,
    - `unitCost` dari produk saat checkout,
    - `lineCost = round(unitCost × qty / 1000)`,
    - returned/refunded = 0.
13. `applySaleStock(tx, ...)`.
14. `touchDataChanged(tx, now)`.
15. Return `CheckoutResult`.

Aturan:

- Jangan `await` di transaksi.
- Jangan membaca cost dari cart.
- Jangan mengubah harga dari layar Kasir.
- Nominal cash/noncash disimpan sesuai PRD.
- Cart tidak di-clear di service; UI clear setelah sukses.
- Service tidak melakukan warning stok negatif; warning adalah UI.

### 5.4 Checkout Preview untuk UI

UI membutuhkan total dan warning stok sebelum simpan. Tambah pure helper di `src/features/sales/domain/cart.ts`:

```ts
export type CheckoutPreview = CartTotals & {
  changeAmount: number;
  negativeStockLines: Array<{
    productId: string;
    name: string;
    afterMilli: number;
  }>;
};

previewCheckout(
  lines: CartLine[],
  discount: DiscountInput | null,
  payment: { method: PaymentMethod; cashReceived: number | null },
): Result<CheckoutPreview>;
```

`previewCheckout` tidak menulis DB dan memakai `stockAtAddMilli` untuk estimasi warning. Service final tetap memakai stok DB saat transaksi.

### 5.5 Return Service

`src/features/sales/services/return.service.ts`:

```ts
export type ReturnInput = {
  transactionId: string;
  items: Array<{ transactionItemId: string; qtyMilli: number }>;
  reason: string | null;
};

export type ReturnResult = {
  returnId: string;
  number: string;
  totalRefund: number;
};

export function createReturn(deps: AppDeps, input: ReturnInput): Result<ReturnResult>;
```

Urutan:

1. Validasi Zod: transactionId; items minimal 1; qty > 0; reason max 200/null.
2. `runInTransaction`.
3. Baca transaksi + item; tidak ada → `TRANSACTION_NOT_FOUND`.
4. Status `fully_returned` → `RETURN_ALREADY_COMPLETE`.
5. `reason` di-trim; string kosong menjadi null.
6. Setiap item harus milik transaksi.
7. Qty > remaining → `RETURN_QTY_EXCEEDED`, detail per item.
8. Hitung refund dan cost refund domain.
9. Ambil nomor `RET`.
10. Insert `returns`:
    - `refundMethod = transaction.paymentMethod`,
    - `totalRefund`, `totalCostRefund`,
    - `reason` dari input; `note=null`,
    - `businessDate` hari retur, `createdAt`.
11. Insert `return_items`.
12. Increment `transaction_items.returned_qty_milli`, `refunded_amount`, `refunded_cost`.
13. `applyReturnStock` untuk item tracked.
14. Tentukan status baru dari seluruh item; update `transactions.status`.
15. `touchDataChanged`.
16. Return `ReturnResult`.

Aturan:

- Retur produk nonaktif tetap boleh.
- Produk tanpa lacak stok tidak membuat movement.
- Refund method tidak bisa dipilih user.
- Retur tidak mengubah diskon transaksi asli.
- Retur berulang memakai sisa qty/refund.
- Refund item terakhir tepat.
- Tidak ada edit/hapus retur.

### 5.6 Query Service

`transaction-query.service.ts`:

```ts
listTransactionRows(db, filters, limit, cursor?): TransactionListRow[];
getTransactionDetail(db, id): Result<TransactionDetail>;
```

`receipt.service.ts`:

```ts
getSaleReceipt(db, id): Result<SaleReceiptData>;
getReturnReceipt(db, id): Result<ReturnReceiptData>;
```

Filter:

```ts
export type TransactionFilters = {
  search: string;
  datePreset: 'today' | '7d' | '30d' | 'all';
  paymentMethod: PaymentMethod | 'all';
  status: TransactionStatus | 'all';
};
```

- Search nomor di-trim, di-escape LIKE.
- Normalisasi filter sebelum query key.
- Tanggal dihitung dari `nowBusinessDate` saat query.
- Preset 7 hari = hari ini + 6 hari sebelumnya; 30 hari = hari ini + 29 hari sebelumnya.
- Default filter riwayat: Hari ini, semua metode, semua status.

### 5.7 Error Mapping

| Situasi                   | Error                     |
| ------------------------- | ------------------------- |
| Cart kosong               | `CART_EMPTY`              |
| Diskon melebihi subtotal  | `DISCOUNT_EXCEEDED`       |
| Uang tunai kurang         | `CASH_INSUFFICIENT`       |
| Produk hilang             | `PRODUCT_NOT_FOUND`       |
| Produk nonaktif           | `PRODUCT_INACTIVE`        |
| Transaksi tidak ditemukan | `TRANSACTION_NOT_FOUND`   |
| Retur tidak ditemukan     | `RETURN_NOT_FOUND`        |
| Qty retur berlebih        | `RETURN_QTY_EXCEEDED`     |
| Transaksi sudah full      | `RETURN_ALREADY_COMPLETE` |
| Refund melebihi nilai     | `RETURN_REFUND_EXCEEDED`  |
| Form invalid              | `ValidationError`         |
| Bug invariant             | `InvariantError`          |

`TRANSACTION_NOT_FOUND` dan `RETURN_NOT_FOUND` ditambahkan ke `ErrorCode` dan ARCH error catalog.

---

## 6. State dan Query Layer

### 6.1 Cart Store

`src/stores/cart-store.ts`:

```ts
type CartState = {
  lines: CartLine[];
  discount: DiscountInput | null;
  addProduct: (product: PosProduct) => void;
  setQty: (productId: string, qtyMilli: QtyMilli) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  setDiscount: (discount: DiscountInput | null) => void;
};
```

Aturan:

- Tap produk membuat line qty 1000; tap lagi +1000.
- `addProduct` menyimpan snapshot nama/SKU/satuan/harga/stok.
- Nilai branded dibuat lewat `asRupiah`/`asQtyMilli`; jangan memakai cast.
- `setQty` hanya menerima qty > 0; qty 0 bukan aksi valid.
- Remove memakai tombol eksplisit.
- `clear` menghapus lines dan discount.
- Total tidak disimpan; dihitung pure.
- Jika baris terakhir dihapus, discount otomatis menjadi null.
- Cart tidak menyimpan cost.
- Cart bertahan saat pindah layar/background.
- Cart hilang saat force close.
- `DatabaseProvider.resetDatabase()` wajib memanggil `useCartStore.getState().clear()`.
- Restore M4 nanti juga harus clear.

### 6.2 Query Keys

Tambahkan ke `src/core/query/query-keys.ts`:

```ts
pos: {
  products: (filters: PosProductFilters) => ['pos', 'products', filters] as const,
  categories: ['pos', 'categories'] as const,
},
transactions: {
  all: ['transactions'] as const,
  list: (filters: TransactionFilters) => ['transactions', 'list', filters] as const,
  detail: (id: string) => ['transactions', 'detail', id] as const,
},
returns: {
  byTransaction: (transactionId: string) => ['returns', 'transaction', transactionId] as const,
  detail: (id: string) => ['returns', 'detail', id] as const,
},
receipts: {
  profile: ['receipts', 'profile'] as const,
},
```

`PosProductFilters`:

```ts
{ search: string; categoryId: string | null }
```

Search dinormalisasi trim + lowercase.

### 6.3 Hooks

| Hook                          | Tipe     | Query                                      |
| ----------------------------- | -------- | ------------------------------------------ |
| `usePosProducts(filters)`     | infinite | `pos.products`                             |
| `usePosCategories()`          | query    | `pos.categories`                           |
| `useTransactionList(filters)` | infinite | `transactions.list`                        |
| `useTransactionDetail(id)`    | query    | `transactions.detail`                      |
| `useReturnsByTransaction(id)` | query    | `returns.byTransaction`                    |
| `useReceiptProfile()`         | query    | `receipts.profile`                         |
| `useSaleReceipt(id)`          | composed | `transactions.detail` + `receipts.profile` |
| `useReturnReceipt(id)`        | composed | `returns.detail` + `receipts.profile`      |
| `useCheckout()`               | mutation | —                                          |
| `useCreateReturn()`           | mutation | —                                          |

Semua query memakai `unwrapResult`; `retry:false`, `networkMode:'always'` dari client.

### 6.4 Invalidasi

Checkout:

- `products.all`
- `pos.products` prefix
- `stock.summary`
- `stock.critical()`
- `stock.product` dan `stock.movements` prefix untuk produk yang dijual
- `transactions.all`
- `receipts.profile` tidak diinvalidasi checkout; receipt memakai profil saat dibuka.

Retur:

- `transactions.detail(transactionId)`
- `transactions.all`
- `returns.byTransaction(transactionId)`
- `returns.detail(returnId)` bila ada
- `products.all`
- `pos.products` prefix
- `stock.summary`, `stock.critical()`
- `stock.product`/`stock.movements` prefix untuk produk yang diretur

M1 mutation yang harus menambah invalidasi M2:

- create/update/delete/set-active produk: `pos.products` dan `pos.categories` (bila kategori ikut tampil).
- category create/update/delete: `pos.products`, `pos.categories`.
- adjust stok: `pos.products`.
- update profile: `receipts.profile` supaya struk ulang memakai header/footer terbaru.

Tidak ada invalidasi laporan/dashboard karena belum ada di M2.

### 6.5 Types

```ts
export type PosProduct = {
  id: string;
  name: string;
  sku: string | null;
  categoryId: string | null;
  categoryName: string | null;
  sellPrice: number;
  unit: string;
  trackStock: boolean;
  stockMilli: number;
  minStockMilli: number;
  isFavorite: boolean;
};

export type PosProductFilters = {
  search: string;
  categoryId: string | null;
};

export type TransactionListRow = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  total: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  itemCount: number;
};

export type TransactionItemDetail = {
  id: string;
  productId: string | null;
  productName: string;
  sku: string | null;
  unit: string;
  qtyMilli: number;
  unitPrice: number;
  lineSubtotal: number;
  discountShare: number;
  lineTotal: number;
  returnedQtyMilli: number;
  refundedAmount: number;
};

export type ReturnSummary = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  totalRefund: number;
  refundMethod: PaymentMethod;
};

export type TransactionDetail = {
  id: string;
  number: string;
  businessDate: string;
  createdAt: string;
  subtotal: number;
  discountType: 'nominal' | 'percent' | null;
  discountValue: number;
  discountAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  cashReceived: number | null;
  changeAmount: number;
  status: TransactionStatus;
  itemCount: number;
  items: TransactionItemDetail[];
  returns: ReturnSummary[];
};

export type ReturnItemDetail = {
  id: string;
  transactionItemId: string;
  productId: string | null;
  productName: string;
  unit: string;
  qtyMilli: number;
  refundAmount: number;
};

export type ReturnDetail = {
  id: string;
  number: string;
  transactionId: string;
  transactionNumber: string;
  businessDate: string;
  createdAt: string;
  refundMethod: PaymentMethod;
  totalRefund: number;
  reason: string | null;
  items: ReturnItemDetail[];
};

export type ReceiptProfile = {
  name: string;
  address: string | null;
  phone: string | null;
  receiptFooter: string;
};

export type SaleReceiptData = {
  transaction: TransactionDetail;
  profile: ReceiptProfile;
};

export type ReturnReceiptData = {
  return: ReturnDetail;
  profile: ReceiptProfile;
};
```

### 6.6 Pagination

- Produk POS: 50/page, offset.
- Riwayat: 50/page, keyset `(created_at, id)`.
- Cursor:

  ```text
  WHERE (created_at < ? OR (created_at = ? AND id < ?))
  ORDER BY created_at DESC, id DESC
  ```

- Filter lain digabung `AND`.
- Jika halaman < 50, `getNextPageParam` undefined.

---

## 7. Navigasi

### 7.1 Route Baru

| Route                   | Screen                     |
| ----------------------- | -------------------------- |
| `/kasir`                | `PosScreen`                |
| `/transaksi`            | `TransactionHistoryScreen` |
| `/transaksi/[id]`       | `TransactionDetailScreen`  |
| `/transaksi/[id]/retur` | `ReturnScreen`             |
| `/kasir/struk/[id]`     | `SaleReceiptScreen`        |
| `/retur/[id]/struk`     | `ReturnReceiptScreen`      |

`RootNavigator` menambah Stack screen untuk route di atas. Route file hanya re-export screen.

### 7.2 Titik Masuk

- Tab Kasir → `/kasir`.
- Header Kasir: ikon History → `/transaksi`.
- Tab Lainnya: ListItem “Riwayat Transaksi” → `/transaksi`.
- Detail transaksi → Retur / Struk.
- Setelah checkout sukses → `router.push('/kasir/struk/[id]')`.
- Setelah retur sukses → `router.replace('/retur/[id]/struk')`.
- Tutup struk penjualan → kembali ke Kasir.
- Tutup struk retur → kembali ke detail transaksi.

### 7.3 Guard

- Transaksi/retur tidak bisa dibuka saat PIN locked karena RootNavigator tidak merender Stack.
- Params invalid → ErrorState / redirect.
- Cart tidak dibuka sebagai route.

---

## 8. UI dan Komponen

### 8.1 Komponen Baru

| Komponen             | Kontrak                                                                             |
| -------------------- | ----------------------------------------------------------------------------------- |
| `Sheet`              | RN `Modal` slide, backdrop, handle, scroll, safe area, testID. API sama dengan wrapper lama. |
| `PosProductCard`     | produk, harga, stok/satuan, favorit, kritis, `onPress`; 2 kolom                     |
| `CartLine`           | nama, qty input/stepper, satuan, line subtotal, remove; 72 min                      |
| `CartSummaryBar`     | jumlah item, total, tombol Bayar; sticky; disabled kosong                           |
| `PaymentMethodCard`  | Tunai/QRIS/Transfer, selected 2px primary                                           |
| `CashKeypad`         | display nominal, keypad 3×4, backspace, quick amount; 56–64 tombol                  |
| `TransactionRow`     | nomor, waktu, total, metode, status; tap detail                                     |
| `ReturnLine`         | item, qty terjual/sisa, input qty, refund preview                                   |
| `ReceiptTemplate`    | struk penjualan/retur, putih-hitam, tanpa cost                                      |
| `ReceiptScreenShell` | header, preview receipt, tombol PNG/teks, error share                               |

Gunakan token. Struk memakai token `receipt-*` yang sudah ada, bukan hex langsung.

### 8.2 Layar Kasir

```text
Header: [History]  Kasir
[Search produk atau SKU]
[Semua] [Kategori...]
Favorit / produk (grid 2 kolom)
...
[3 item · Rp45.000  Bayar]
```

- Header memakai logo + nama usaha (fallback “Kasir”), action riwayat (History 24).
- SearchInput debounce 200 ms.
- Category chips horizontal.
- FlashList 2 kolom, 50/page.
- Favorit diurutkan di atas, star kecil.
- Stok tampil jika trackStock; badge warning jika <= min / negatif.
- Tap produk → cart store; tidak membuka sheet setiap tap.
- Cart summary bar sticky; tap bar membuka cart sheet; tombol Bayar membuka payment sheet.
- Jumlah item pada summary bar = jumlah baris unik di cart, bukan total milli.
- Empty state: “Belum ada produk. Tambah produk dulu.” aksi ke Produk.

### 8.3 Cart Sheet

- Bottom sheet 80–90%, scroll.
- Daftar CartLine.
- Qty stepper ±1000 dan input desimal.
- Hapus item.
- Tombol “Kosongkan” + ConfirmDialog.
- Bagian diskon: pilihan Nominal/Persen + input + hapus diskon.
- Ringkasan subtotal, diskon, total.
- CTA “Lanjut ke Pembayaran” 48.
- Qty/disk invalid menampilkan error inline dan CTA disabled.
- Tutup sheet tidak menghapus cart.

### 8.4 Payment Sheet

- Bottom sheet 90%, scroll/keyboard aware.
- Total besar.
- PaymentMethodCard Tunai/QRIS/Transfer. Tidak ada metode terpilih saat sheet dibuka; tombol simpan disabled sampai metode dipilih.
- Ganti metode mereset `cashReceived` ke null.
- Tunai: CashKeypad (maksimal 12 digit), quick amount:
  - Uang pas (set total),
  - Rp50.000,
  - Rp100.000.
  - Chip < total disabled.
- Kembalian live; kurang → pesan “Uang diterima kurang RpX.”
- Non-tunai: teks “Konfirmasi pembayaran sudah diterima.” tanpa kembalian.
- Warning stok negatif inline:
  - “Stok boleh minus. Lanjutkan?”
  - Daftar produk yang akan negatif.
  - Tidak memblokir.
- Tombol simpan 48: “Simpan Transaksi” untuk tunai, “Konfirmasi Lunas” untuk QRIS/transfer; disabled jika invalid/pending.
- Guard `useRef` mencegah double submit.
- Sukses: clear cart, tutup kedua sheet, push struk.
- Gagal: sheet tetap terbuka, cart tetap, error toast.
- `PRODUCT_NOT_FOUND`/`PRODUCT_INACTIVE` saat preflight: tandai produk bermasalah, jangan clear cart.

### 8.5 Struk

- Preview putih, lebar konten 360, padding 24.
- Header logo mark hitam 24 + nama usaha, alamat/telepon jika ada.
- Nomor, tanggal/waktu.
- Item: nama, qty × harga, subtotal baris.
- Subtotal, diskon, total.
- Metode bayar; tunai + diterima + kembalian.
- Footer profil. Jika profil tidak ada (tidak seharusnya setelah onboarding), fallback nama “RAVIKA POS” dan footer “Terima kasih”.
- Return receipt: nomor retur, nomor transaksi asal, tanggal, item qty refund, metode refund, footer.
- Tidak menampilkan harga modal.
- Tombol “Bagikan PNG” dan “Bagikan Teks”.
- Capture `react-native-view-shot`:
  - `collapsable={false}`,
  - tunggu onLayout,
  - ukur lebar/tinggi receipt via `onLayout`,
  - `captureRef(ref, {format:'png', quality:1, result:'tmpfile', width:720, height:round(720 × tinggi / lebar)})`,
  - share `expo-sharing`,
  - hapus file temp setelah share,
  - share gagal → toast, transaksi tetap.
- Teks share memakai `buildSaleReceiptText`/`buildReturnReceiptText`.
- Jika `Sharing.isAvailableAsync()` false, tombol PNG disabled dengan helper; teks tetap bisa.
- Tombol share disabled sampai receipt selesai layout.

### 8.6 Riwayat Transaksi

- Header “Riwayat Transaksi”, back.
- Filter chips: Hari ini / 7 hari / 30 hari / Semua.
- Payment chips: Semua / Tunai / QRIS / Transfer.
- Status chips: Semua / Lunas / Retur sebagian / Retur penuh.
- SearchInput nomor.
- FlashList 50/page.
- Row: nomor, tanggal/waktu, total, method badge, status badge.
- Tap row → detail.
- Empty state dengan aksi “Buka Kasir”.
- Error/loading state.

### 8.7 Detail Transaksi

- Header nomor transaksi + status.
- Tanggal/waktu.
- Item list: nama, qty × harga, diskon share jika >0, line total.
- Ringkasan subtotal, diskon, total.
- Pembayaran: metode, uang diterima, kembalian.
- Daftar retur terkait dengan nomor, tanggal, total refund; tap → struk retur.
- Actions: “Bagikan Struk”, “Retur”.
- “Retur” disabled/hidden jika `fully_returned`.
- Tidak ada edit/hapus.

### 8.8 Retur

- Header “Retur”.
- Info transaksi asal.
- Daftar item: qty terjual, sudah retur, sisa; input qty; refund preview.
- Total refund besar.
- Alasan opsional max 200.
- CTA “Konfirmasi Retur” 48.
- Qty 0 diabaikan; minimal satu item >0.
- Validasi per item.
- Sukses → struk retur.
- Konfirmasi meninggalkan form jika ada qty >0 atau alasan terisi.

### 8.9 Lainnya dan Beranda

- `SettingsHubScreen` menambah ListItem “Riwayat Transaksi” di atas Profil, testID `settings.transactions.row`.
- ChecklistCard:
  - “Transaksi pertama” aktif → `/kasir`.
  - “Backup pertama” tetap disabled M4.
  - Tambah prop `onFirstTransaction`.
- Home copy:
  - “Kasir siap” dan “Berikutnya laporan M3”.
- Tidak menambah dashboard angka.

### 8.10 TestID Minimum

```text
pos.history.button
pos.search.input
pos.category.<id>
pos.product.<id>

pos.cart.open
pos.cart.line.<productId>
pos.cart.qty.<productId>
pos.cart.remove.<productId>
pos.cart.clear
pos.cart.discount.toggle
pos.cart.discount.nominal
pos.cart.discount.percent
pos.cart.discount.value
pos.cart.checkout

pos.payment.cash
pos.payment.qris
pos.payment.transfer
pos.cash.keypad.<digit>
pos.cash.backspace
pos.cash.exact
pos.cash.50000
pos.cash.100000
pos.payment.confirm

transaction.list.filter.today
transaction.list.filter.7d
transaction.list.filter.30d
transaction.list.filter.all
transaction.list.payment.<method>
transaction.list.status.<status>
transaction.row.<id>

transaction.detail.share
transaction.detail.return
return.line.<transactionItemId>
return.qty.<transactionItemId>
return.reason
return.confirm

receipt.share.png
receipt.share.text
receipt.close
return.receipt.share.png
return.receipt.share.text
```

---

## 9. Epics dan Acceptance

### 9.1 M2-E1 — POS Browsing

- Grid aktif 2 kolom, search, kategori, favorit, stok.
- Hanya produk aktif.
- Favorit di atas.
- Tap menambah 1 satuan.

Acceptance:

- [x] Produk aktif tampil; nonaktif tidak tampil.
- [x] Search nama/SKU debounce.
- [x] Filter kategori.
- [x] Favorit di atas dan bertanda.
- [x] Stok 0 tetap tampil.
- [ ] Search 10.000 produk <300 ms p95 (M4/M5 profiling; target spec).
- [x] Grid memakai FlashList, tidak jank.

### 9.2 M2-E2 — Cart

- Tambah/merge, qty desimal, hapus, kosongkan, diskon, total.

Acceptance:

- [x] Tap dua kali menambah 2 satuan.
- [x] Qty 0,5 kg valid.
- [x] Qty 0 ditolak.
- [x] Hapus item.
- [x] Kosongkan dengan konfirmasi.
- [x] Diskon nominal/persen valid.
- [x] Diskon > subtotal ditolak.
- [x] Total tabular.
- [x] Cart bertahan pindah layar/background.
- [x] Cart hilang saat force close.

### 9.3 M2-E3 — Checkout

- Tunai, non-tunai, diskon, atomic, double submit, stok negatif.

Acceptance:

- [x] AC-003 tunai.
- [x] AC-004 QRIS.
- [x] AC-005 qty desimal.
- [x] AC-006 stok negatif warning, tetap bisa simpan.
- [x] AC-007 diskon 10%.
- [x] AC-023 double tap satu transaksi.
- [ ] AC-024 kill saat simpan tidak setengah jadi (DB rollback + device).
- [x] Cash kurang ditolak.
- [x] Non-tunai tanpa kembalian.
- [x] Nomor `TRX`.
- [ ] Checkout p95 <500 ms.
- [x] Cart tetap saat gagal.
- [x] Total 0 valid.

### 9.4 M2-E4 — Receipt

- Preview, PNG, text, share, retur receipt.

Acceptance:

- [x] AC-029 struk ulang snapshot sama.
- [x] Share PNG ke WhatsApp/manual device.
- [x] Share teks.
- [x] Struk tidak menampilkan modal.
- [x] Gagal share tidak menggagalkan transaksi.
- [x] Receipt putih di dark mode.

### 9.5 M2-E5 — Riwayat

- List, filter, search, detail, returns, struk ulang.

Acceptance:

- [x] Transaksi muncul setelah checkout.
- [x] Filter tanggal preset.
- [x] Filter metode/status.
- [x] Search nomor.
- [x] Detail item/diskon/pembayaran/status.
- [x] Daftar retur.
- [x] Pagination keyset tanpa duplikat.
- [x] Empty/error/loading.

### 9.6 M2-E6 — Retur

- Sebagian/penuh/berulang, refund, stock, status, struk.

Acceptance:

- [x] AC-008 retur tunai.
- [x] AC-009 retur QRIS.
- [x] AC-010 retur penuh.
- [x] AC-011 retur berulang.
- [x] Refund setelah diskon.
- [x] Refund item terakhir tepat.
- [x] Qty > sisa ditolak.
- [x] Status update.
- [x] Stok kembali.
- [x] Untracked tidak membuat movement.
- [x] Alasan max 200.
- [x] Struk retur.

### 9.7 M2-E7 — Test/E2E

- Unit, DB, component, Maestro.

Acceptance:

- [x] `npm run check` lulus.
- [x] `expo-doctor` lulus.
- [x] DB rollback test.
- [x] Double submit test.
- [x] Maestro cash/noncash/decimal/return.
- [x] Demo device.
- [x] Light/dark/font 1.3.

---

## 10. Test Plan

### 10.1 Unit

| File                      | Kasus                                                                |
| ------------------------- | -------------------------------------------------------------------- |
| `cart.test.ts`            | subtotal, qty, diskon nominal/persen, alokasi BR-009, total 0, error |
| `return.test.ts`          | sisa qty, refund, cost, exact last, berulang, full                   |
| `document-number.test.ts` | format, sequence, rollover                                           |
| `receipt-text.test.ts`    | sale, return, tunai, non-tunai, diskon, footer                       |
| `date-range.test.ts`      | today/7d/30d/all                                                     |

### 10.2 DB

- Checkout creates transaction/items/movements/number.
- Checkout rollback on forced failure.
- Checkout empty cart, inactive product, missing product.
- Cash insufficient, discount exceeded.
- Negative stock allowed.
- Sequential numbers same day, different day resets.
- Return partial/full/repeated.
- Last refund exact; qty/refund constraints.
- Return inactive product allowed; untracked no movement.
- Status paid/partial/full.
- Returns by transaction, detail.
- History filters/pagination/search.
- Transaction detail snapshot.
- Receipt data.
- No migration.

### 10.3 Component

- PosProductCard.
- Cart line qty/remove.
- Cart summary bar disabled/enabled.
- Payment method/cash keypad/change/insufficient.
- Return line/refund.
- Receipt template.
- History filter chips/row.

### 10.4 Maestro

Flows:

- `m2-cash-sale.yaml`: onboarding + product + sale 2 + cash 50.000 + receipt + stock.
- `m2-noncash.yaml`: QRIS.
- `m2-decimal.yaml`: 0,5 kg.
- `m2-negative.yaml`: stok 1 jual 2 warning.
- `m2-discount.yaml`: 10%.
- `m2-return.yaml`: transaksi 2 item, retur 1, struk retur.
- `m2-full-return.yaml`.
- `m2-repeat-return.yaml`.
- `m2-history-filter.yaml`.
- `m2-struk-ulang.yaml`.

Gunakan helper setup produk. TestID stabil.

### 10.5 Device

- Share PNG dan teks.
- Share gagal (batalkan share sheet).
- Dark mode receipt.
- Font scale 1.3.
- Kill app saat checkout (manual, tidak ada transaksi setengah).
- Checkout p95 di emulator.

---

## 11. Docs yang Wajib Diperbarui

- `docs/PRD.md`: catatan reason retur, baris struk sebelum diskon.
- `docs/ARCHITECTURE.md`: route, query key, error code, kontrak inventory, receipt.
- `docs/DESIGN_SYSTEM.md`: komponen M2/gallery.
- `docs/ROADMAP.md`: status M2.
- `docs/specifications/M2-POS-RETURNS.md`: dokumen ini.
- `/dev/ui`: PosProductCard, CartLine, CartSummaryBar, PaymentMethodCard, CashKeypad, TransactionRow, ReceiptTemplate.
- `AGENTS.md`: state M2.

---

## 12. Exit Gate M2

- [x] Grid/search/favorit.
- [x] Cart qty desimal.
- [x] Diskon transaksi.
- [x] Tunai + non-tunai.
- [x] Checkout atomic (DB rollback test).
- [x] Struk PNG/teks (PNG share sheet teruji; teks memakai `Share.share`).
- [x] Riwayat + detail.
- [x] Retur sebagian/penuh/berulang.
- [x] Stok dan refund konsisten.
- [x] AC-003..AC-011, AC-023, AC-029 tercakup unit/DB/component test (AC-023 memakai submit guard test).
- [ ] AC-024 device kill saat simpan belum diuji.
- [ ] Checkout p95 <500 ms.
- [x] `npm run check`.
- [x] `expo-doctor`.
- [x] Maestro M2 (10 flow lulus di emulator Android 16/API 36).
- [x] Demo jual + retur di emulator (Maestro cash, QRIS, retur).
- [x] Light/dark/font 1.3 (dark receipt/Kasir dan font 1.3 dicek di emulator).
- [x] Docs updated.

---

## 13. Review Focus

1. Alokasi diskon 1 rupiah pada 2–3 item; jumlah shares harus tepat.
2. Refund item terakhir setelah retur berulang; tidak boleh selisih.
3. Stok negatif checkout dan ledger before/after untuk qty desimal.
4. Double submit dan app kill saat checkout.
5. Produk berubah/hilang/nonaktif saat ada di cart.
6. Capture/share struk di dark mode dan font scale.
7. Keyset pagination transaksi dengan timestamp sama.

## 14. Risiko M2

| Risiko                         | Mitigasi                                       |
| ------------------------------ | ---------------------------------------------- |
| Pembulatan diskon/refund salah | Unit test BR-009 + exact last refund           |
| Checkout setengah jadi         | `runInTransaction`, rollback test, device kill |
| Struk gagal share              | Transaksi tetap, tombol ulang dari detail      |
| Capture blank                  | onLayout + collapsable false + width 720       |
| Keyboard menutup sheet         | CashKeypad, sheet keyboard aware               |
| Performa grid 10k              | Index, limit 50, FlashList                     |
| Double submit                  | Ref guard + disabled + DB test                 |
| Cart stale                     | Snapshot cart + validasi produk saat checkout  |
| Reset data menyisakan cart     | clear cart di reset provider                   |

---

## 15. Handoff M2

```text
Milestone: M2 POS & Returns
Status:
Epic selesai:
Test:
Device:
Build ID:
Schema version:
Yang belum:
Risiko:
Next: M3 Finance & Reports
```

---

## 16. Yang Tidak Boleh Dilakukan di M2

- Membuat laporan, dashboard angka, pengeluaran, tutup buku, backup/restore.
- Mengedit/menghapus transaksi.
- Menambah diskon item, pajak, customer/supplier.
- Menyimpan harga modal di receipt.
- Memakai `Alert.alert` untuk konfirmasi utama.
- Menambah dependency baru.
- Menambah schema/migration tanpa memperbarui spec.
- Mengizinkan checkout saat cart kosong.
- Memblokir penjualan karena stok negatif.
- Menyimpan cart ke database.
- Menaruh SQL/Drizzle di komponen/route.

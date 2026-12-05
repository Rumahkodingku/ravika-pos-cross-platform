# SPESIFIKASI TEKNIS — M3 FINANCE & REPORTS

| Field             | Nilai                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Nama Dokumen      | Spesifikasi Teknis M3 — Finance & Reports                                                             |
| Versi             | 1.0                                                                                                   |
| Status            | Approved — implemented                                                                                |
| Tanggal           | 5 Desember 2026                                                                                       |
| Milestone         | M3 Finance & Reports                                                                                  |
| Target Rilis      | v0.4 Finance                                                                                          |
| Dokumen Acuan     | `docs/PRD.md` v1.0, `docs/ARCHITECTURE.md` v1.0, `docs/DESIGN_SYSTEM.md` v1.0, `docs/ROADMAP.md` v1.0 |
| Dependency        | M2 Done                                                                                               |
| Package Android   | `com.ravika.pos`                                                                                      |
| Versi Aplikasi M3 | `0.4.0` (`versionCode` 4)                                                                             |

---

## 0. Tujuan Dokumen

Dokumen ini mengubah epic M3 di `docs/ROADMAP.md` menjadi spesifikasi teknis yang bisa dieksekusi tanpa keputusan produk terbuka. Fokus M3:

- pencatatan pengeluaran tunai/non-tunai, filter, edit, soft delete,
- kategori pengeluaran default dan custom,
- tutup buku harian: rekap kas, kas fisik, selisih, snapshot, tutup ulang, stale,
- rekap tutup buku PNG/teks,
- lima laporan inti dengan filter tanggal,
- dashboard Beranda,
- read model SQL async untuk dashboard/laporan,
- index migration, test, Maestro, device gate.

M3 **tidak** mengimplementasikan backup/restore file, dark-mode QA menyeluruh, performance 2GB, grafik, export CSV/PDF, foto nota, pengeluaran berulang, purchase, pajak, atau fitur P1.

### 0.1 Keputusan yang Dikunci

| #    | Topik                      | Keputusan                                                                                                                                    | Konsekuensi                                                                     |
| ---- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| D-01 | Pemilih tanggal            | Kalender internal berbasis `date-fns`, tanpa dependency baru. Satu komponen `DatePickerSheet` untuk single date dan range.                   | Tidak ada ADR dependency; UI konsisten di laporan, pengeluaran, dan tutup buku. |
| D-02 | Default filter laporan     | Bulan berjalan sampai hari ini (`month-to-date`). Dashboard tetap hari ini.                                                                  | Laporan langsung relevan tanpa tap tambahan.                                    |
| D-03 | Filter laporan stok        | Satu tanggal posisi. Chip: Hari ini, 7 hari lalu, Awal bulan, Pilih tanggal.                                                                 | Stok adalah snapshot; tidak memakai rentang agregat.                            |
| D-04 | Total laporan transaksi    | Omzet bersih: `SUM(transactions.total)` pada periode, sebelum retur. Retur tampil terpisah di Ringkasan.                                     | Label “Omzet bersih”, bukan “Penjualan neto”.                                   |
| D-05 | Rekap tutup buku           | Route `/tutup-buku/ringkasan/[date]`. Setelah simpan, `replace` ke route ini. Riwayat membuka route yang sama.                               | Preview, share PNG/teks, stale, dan tutup ulang punya satu layar.               |
| D-06 | Kategori pengeluaran       | Empat default dilindungi dari hapus, boleh diubah namanya. Kategori custom bisa tambah/edit/hapus jika tidak dipakai, termasuk soft-deleted. | Kategori wajib tidak bisa hilang.                                               |
| D-07 | Tutup ulang                | `opening_cash`, `actual_cash`, dan `note` di-prefill dari snapshot lama; komponen penjualan/refund/pengeluaran dihitung ulang.               | Editan kas awal pemilik tidak hilang.                                           |
| D-08 | Produk retur saja          | Laporan produk menampilkan baris produk yang hanya punya retur pada periode, dengan qty neto negatif.                                        | Retur tanggal tersebut terlihat di laporan produk.                              |
| D-09 | Omzet dashboard            | Card Beranda memakai label “Penjualan neto” = penjualan setelah diskon dikurangi retur hari ini.                                             | Istilah selaras glossary; “Omzet bersih” hanya di laporan.                      |
| D-10 | Stale tutup buku           | Dihitung dari mutasi per tanggal: transaksi/retur `created_at`, pengeluaran `created_at`/`updated_at`/`deleted_at` setelah `closed_at`.      | `last_write_at` global tidak dipakai untuk stale.                               |
| D-11 | Kas seharusnya dashboard   | Dihitung live dari BR-023 dan kas awal close terakhir sebelum hari ini. Status close tetap “belum/sudah/usang”.                              | Angka dashboard selalu konsisten dengan data saat ini.                          |
| D-12 | Schema M3                  | Tidak ada tabel/kolom baru. Migration hanya index.                                                                                           | Tidak ada perubahan bentuk data; backup tetap kompatibel.                       |
| D-13 | Dependency baru            | Tidak ada. `date-fns`, `react-native-view-shot`, `expo-sharing` sudah terpasang.                                                             | Tidak perlu ADR dependency.                                                     |
| D-14 | Laporan transaksi          | Read model async terpisah di `reports`; tidak mengimpor service/repository `sales`. Baris membuka `/transaksi/[id]`.                         | Boundary reports tetap read-only.                                               |
| D-15 | Versi aplikasi             | `0.4.0`, `versionCode` 4.                                                                                                                    | Sesuai ROADMAP v0.4.                                                            |
| D-16 | Default filter pengeluaran | Bulan berjalan sampai hari ini; preset + custom.                                                                                             | Sama dengan laporan.                                                            |
| D-17 | Kas seharusnya negatif     | Ditolak dengan `CLOSE_EXPECTED_NEGATIVE`, bukan di-clamp 0.                                                                                  | Tidak menyembunyikan data kas yang tidak konsisten.                             |
| D-18 | Seed kategori default      | Tetap fresh-install seed dari M1. Existing install sudah punya empat kategori; default tidak bisa dihapus.                                   | Tidak ada reseed yang menimpa perubahan pengguna.                               |

### 0.2 Amandemen Dokumen yang Wajib

M3 WAJIB memperbarui dokumen berikut saat implementasi:

1. **PRD**:
   - DASH-001 dan aturan dashboard memakai “Penjualan neto” untuk angka setelah retur.
   - RPT-005/RPT-007 mencatat laporan stok memakai satu tanggal posisi.
   - EXP-010 mencatat default category tidak bisa dihapus.
   - CLOSE-011 mencatat stale dihitung per tanggal dari timestamp mutasi.
2. **ARCHITECTURE**:
   - route M3, query key, error code baru, read model dashboard/reports/stock, index migration, invalidation matrix.
   - dependency kecil `dashboard → system` untuk profil/bootstrap/checklist read-only, dan `finance → system` untuk profil pada rekap close.
3. **DESIGN_SYSTEM**:
   - `DatePickerSheet`, `DateRangeChips`, `ReportRow`, `CloseSummary`, `ExpenseRow`, `MetricCard` masuk gallery dan state matrix.
   - aturan padding layar/form/laporan.
4. **ROADMAP**: status M3 In Progress/In Review/Done.
5. **AGENTS.md**: state setelah M3 selesai.
6. **`docs/specifications/M3-FINANCE-REPORTS.md`**: dokumen ini.

### 0.3 Pendekatan

Tiga pilihan dipertimbangkan:

1. **Semua sync Drizzle** — sedikit kode, tetapi melanggar aturan performa; laporan 100k memblokir JS thread.
2. **Semua async read model termasuk CRUD** — konsisten, tetapi CRUD kehilangan transaksi atomik Drizzle dan `Result`.
3. **Hybrid** — CRUD dan tutup buku memakai Drizzle sync + `runInTransaction`; dashboard/laporan memakai `db.$client` async read model. **Dipilih.**
4. **Date picker native** — menambah dependency dan dev build; **ditolak** karena kalender internal cukup untuk P0.
5. **Custom range via input teks** — murah tetapi rawan format; **ditolak**.

---

## 1. Ruang Lingkup

### 1.1 Termasuk

- Pengeluaran: list, filter tanggal/kategori/metode, tambah, edit, hapus (soft delete), detail kas.
- Kategori pengeluaran: list default/custom, tambah, rename, hapus custom yang tidak dipakai.
- Tutup buku: rekap tanggal, kas awal otomatis/editable, kas seharusnya, kas fisik, selisih, catatan, snapshot, tutup ulang, stale.
- Riwayat tutup buku dan rekap PNG/teks.
- Lima laporan: Ringkasan, Riwayat Transaksi, Penjualan Produk, Stok, Pengeluaran.
- Filter tanggal: Hari ini, 7 hari, Bulan ini, Custom; date picker internal.
- Dashboard: ringkasan hari ini, quick actions, status close, stok kritis, top 3 produk, checklist, empty state, refresh on focus.
- Read model async dan index migration.
- Query key, hook, invalidasi, error code, test unit/DB/component/Maestro.
- Light/dark, font scale 1.3, a11y, share close.

### 1.2 Tidak Termasuk

- Backup/restore `.ravika`, snapshot otomatis, reset data.
- Grafik, chart, export CSV/PDF, print.
- Foto nota, pengeluaran berulang, purchase, supplier, customer, utang/piutang, pajak.
- Multi-user, multi-outlet, cloud.
- Edit/hapus transaksi.
- Mengubah schema tabel P0.
- Dark-mode/perf 2GB menyeluruh (M4) — M3 hanya cek layar baru.

### 1.3 Dependency M1/M2 yang Dipakai

- Tabel `expenses`, `expense_categories`, `daily_closes`, `transactions`, `transaction_items`, `returns`, `return_items`, `stock_movements`, `products`, `business_profile`, `app_settings`.
- `runInTransaction`, `AppDeps`, `Result`, `ValidationError`, `ConflictError`, `NotFoundError`.
- `money.ts`, `quantity.ts`, `date.ts`, `formatIDR`, `formatIDRValue`, `formatQty`, `formatSignedQty`, `roundHalfUp`.
- `Card`, `Button`, `Input`, `CurrencyInput`, `SearchInput`, `Select`, `Chip`, `Badge`, `ConfirmDialog`, `EmptyState`, `ErrorState`, `Skeleton`, `Screen`, `ScrollScreen`, `Header`, `ListItem`, `DatePicker` baru.
- `@tanstack/react-query`, `date-fns`, `react-native-view-shot`, `expo-sharing`, FlashList.
- `useBusinessProfile`, `useBootstrap`, `useDismissChecklist`, `ChecklistCard` dari system (read-only di dashboard; `useBusinessProfile` juga dipakai rekap tutup buku).
- `receipt` capture/share pattern dari M2.
- Jest dua project, better-sqlite3, Maestro.

---

## 2. Struktur Target M3

```text
src/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx                    # DashboardScreen (mengganti HomeScreen)
│   │   └── laporan.tsx                  # ReportHubScreen
│   ├── laporan/
│   │   ├── ringkasan.tsx                # ReportSummaryScreen
│   │   ├── transaksi.tsx                # ReportTransactionScreen
│   │   ├── produk.tsx                   # ReportProductScreen
│   │   ├── stok.tsx                     # ReportStockScreen
│   │   └── pengeluaran.tsx              # ReportExpenseScreen
│   ├── pengeluaran.tsx                  # ExpenseListScreen
│   ├── pengeluaran/
│   │   ├── baru.tsx                     # ExpenseFormScreen
│   │   └── [id].tsx                     # ExpenseFormScreen
│   ├── pengaturan/
│   │   └── kategori-pengeluaran.tsx     # ExpenseCategoryScreen
│   ├── tutup-buku.tsx                   # DailyCloseScreen
│   └── tutup-buku/
│       ├── riwayat.tsx                  # DailyCloseHistoryScreen
│       └── ringkasan/[date].tsx         # DailyCloseRecapScreen
├── core/
│   └── domain/
│       └── date-range.ts                # DateRange, preset, bounds
├── db/
│   └── read-models/
│       ├── dashboard.ts
│       ├── reports.ts
│       └── stock.ts
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── dashboard-metric-card.tsx
│   │   │   ├── quick-actions.tsx
│   │   │   ├── close-status-card.tsx
│   │   │   ├── critical-stock-list.tsx
│   │   │   └── top-products-list.tsx
│   │   ├── hooks/use-dashboard.ts
│   │   ├── screens/dashboard-screen.tsx
│   │   ├── types.ts
│   │   └── index.ts
│   ├── finance/
│   │   ├── components/
│   │   │   ├── expense-row.tsx
│   │   │   ├── expense-category-row.tsx
│   │   │   ├── close-summary.tsx
│   │   │   └── close-recap-document.tsx
│   │   ├── domain/
│   │   │   ├── daily-close.ts
│   │   │   └── close-recap-text.ts
│   │   ├── hooks/
│   │   │   ├── use-expenses.ts
│   │   │   ├── use-expense-categories.ts
│   │   │   └── use-daily-close.ts
│   │   ├── repositories/
│   │   │   ├── expense.repository.ts
│   │   │   ├── expense-category.repository.ts
│   │   │   └── daily-close.repository.ts
│   │   ├── schemas/
│   │   │   ├── expense.schema.ts
│   │   │   └── expense-category.schema.ts
│   │   ├── services/
│   │   │   ├── expense.service.ts
│   │   │   ├── expense-category.service.ts
│   │   │   └── daily-close.service.ts
│   │   ├── screens/
│   │   │   ├── expense-list-screen.tsx
│   │   │   ├── expense-form-screen.tsx
│   │   │   ├── expense-category-screen.tsx
│   │   │   ├── daily-close-screen.tsx
│   │   │   ├── daily-close-history-screen.tsx
│   │   │   └── daily-close-recap-screen.tsx
│   │   ├── types.ts
│   │   └── index.ts
│   └── reports/
│       ├── components/
│       │   ├── report-shell.tsx
│       │   ├── report-transaction-row.tsx
│       │   ├── report-product-row.tsx
│       │   ├── report-stock-row.tsx
│       │   ├── report-expense-row.tsx
│       │   └── hpp-warning.tsx
│       ├── hooks/
│       │   ├── use-reports.ts
│       │   └── use-report-transactions.ts
│       ├── screens/
│       │   ├── report-hub-screen.tsx
│       │   ├── report-summary-screen.tsx
│       │   ├── report-transaction-screen.tsx
│       │   ├── report-product-screen.tsx
│       │   ├── report-stock-screen.tsx
│       │   └── report-expense-screen.tsx
│       ├── types.ts
│       └── index.ts
└── ui/
    └── components/
        ├── date-picker-sheet.tsx
        ├── date-range-chips.tsx
        └── report-row.tsx
```

Route hanya re-export screen. Tidak ada SQL/service di route.

`features/system/screens/home-screen.tsx` dan export `HomeScreen` dihapus dari public API. Beranda baru adalah `features/dashboard/screens/dashboard-screen.tsx`. `ChecklistCard` tetap di system.

---

## 3. Schema dan Data

### 3.1 Tidak Ada Tabel/Kolom Baru

Semua tabel M3 sudah dibuat di M1:

- `expense_categories`
- `expenses`
- `daily_closes`
- `transactions`, `transaction_items`, `returns`, `return_items`
- `stock_movements`, `products`
- `business_profile`, `app_settings`

Verifikasi wajib:

- `expenses.deleted_at` null untuk data aktif.
- `daily_closes.business_date` unik.
- `daily_closes.difference = actual_cash - expected_cash`.
- `expenses.amount > 0`.
- `expense_categories` unik case-insensitive.
- Index tanggal transaksi/retur/pengeluaran ada.

### 3.2 Migration M3

Satu migration index-only: `0004_m3_finance_indexes.sql`.

Tambah index:

```sql
CREATE INDEX IF NOT EXISTS transactions_business_date_payment_idx
  ON transactions (business_date, payment_method);

CREATE INDEX IF NOT EXISTS expenses_business_date_deleted_idx
  ON expenses (business_date, deleted_at);

CREATE INDEX IF NOT EXISTS expenses_business_date_method_idx
  ON expenses (business_date, payment_method, deleted_at);

CREATE INDEX IF NOT EXISTS stock_movements_business_date_product_idx
  ON stock_movements (business_date, product_id);

CREATE INDEX IF NOT EXISTS products_created_at_idx
  ON products (created_at);
```

Alasan:

- Tutup buku dan laporan kas memfilter tanggal + metode.
- Daftar/agregat pengeluaran memfilter tanggal + soft delete + metode.
- Laporan stok menghitung delta setelah tanggal per produk.
- Laporan stok memfilter produk yang sudah ada pada tanggal.

Aturan:

- Index ditambahkan ke schema Drizzle lalu `npx drizzle-kit generate`.
- Jangan `drizzle-kit push`.
- Tidak ada data migration.
- `schemaVersion` naik dari 4 menjadi 5.
- Backup M4 membaca versi migrasi, bukan angka hardcoded.
- `seedDefaultExpenseCategories` tetap fresh-install; tidak reseed existing.

### 3.3 Seed dan Kategori Default

Empat default: Pembelian stok, Operasional, Prive, Lainnya.

- `is_default = true`.
- Default tidak boleh dihapus.
- Default boleh di-rename.
- Custom `is_default = false`.
- Kategori dipakai — termasuk oleh expense soft-deleted — tidak boleh dihapus.
- Seed existing tidak dijalankan ulang; instalasi M1/M2 sudah memiliki empat default.

---

## 4. Domain Layer

Semua domain pure: tanpa React, Drizzle, file system, atau I/O.

### 4.1 Date Range

`src/core/domain/date-range.ts`:

```ts
export type DateRangePreset = 'today' | '7d' | 'month' | 'custom';

export type DateRange = {
  from: BusinessDate;
  to: BusinessDate;
};

export function resolveDateRange(
  preset: Exclude<DateRangePreset, 'custom'>,
  clock: Clock,
): DateRange;

export function validateDateRange(range: DateRange, today: BusinessDate): boolean;

export function dateRangeIncludes(range: DateRange, date: BusinessDate): boolean;

export function endOfBusinessDateExclusiveIso(date: BusinessDate): string;
```

Aturan:

- `today`: from = to = hari ini.
- `7d`: from = hari ini - 6, to = hari ini. Inklusif 7 hari.
- `month`: from = hari pertama bulan berjalan, to = hari ini. Bukan akhir bulan.
- Custom: user memilih from/to; inklusif; from <= to; tidak boleh masa depan.
- `endOfBusinessDateExclusiveIso`: awal hari berikutnya waktu lokal dalam ISO UTC. Dipakai filter `products.created_at < ?`.
- Format tanggal selalu `YYYY-MM-DD` lokal.
- Tidak memakai UTC date untuk business date.

### 4.2 Stok per Tanggal

`resolveStockPointDate`:

| Pilihan     | Tanggal posisi     |
| ----------- | ------------------ |
| Hari ini    | hari ini           |
| 7 hari lalu | hari ini - 6       |
| Awal bulan  | hari pertama bulan |
| Custom      | satu tanggal       |

Alasan: laporan stok adalah snapshot, bukan agregat periode. Ini keputusan D-03.

### 4.3 Tutup Buku

`src/features/finance/domain/daily-close.ts`:

```ts
export type CloseCashInput = {
  openingCash: Rupiah;
  cashSales: Rupiah;
  cashRefunds: Rupiah;
  cashExpenses: Rupiah;
};

export function calculateExpectedCash(input: CloseCashInput): Rupiah;
export function calculateDifference(actualCash: Rupiah, expectedCash: Rupiah): number;
export function isCloseStale(closedAt: string, latestMutationAt: string | null): boolean;

export function canCloseDate(input: {
  date: BusinessDate;
  today: BusinessDate;
  lastClosedDate: BusinessDate | null;
  hasSnapshot: boolean;
}): boolean;
```

Aturan:

- `expectedCash = openingCash + cashSales - cashRefunds - cashExpenses`.
- `difference = actualCash - expectedCash`; boleh negatif.
- `expectedCash < 0` → `CLOSE_EXPECTED_NEGATIVE`; jangan clamp.
- `actualCash` integer >= 0; note max 200/null.
- `isCloseStale`: `latestMutationAt !== null && latestMutationAt > closedAt`.
- `canCloseDate`:
  - masa depan → false.
  - punya snapshot → true (tutup ulang).
  - belum pernah close → semua tanggal <= hari ini.
  - sudah pernah close → tanggal harus > lastClosedDate, atau punya snapshot.
- `lastClosedDate` diambil dari `MAX(daily_closes.business_date)`, bukan setting.
- Tanggal close boleh hari ini meski sudah ada snapshot (reclose).
- Tutup buku tidak mengunci transaksi.

### 4.4 Stale per Tanggal

`getLatestMutationAtForDate` mengambil maksimum dari:

```sql
SELECT MAX(changed_at) FROM (
  SELECT created_at AS changed_at
  FROM transactions
  WHERE business_date = ?

  UNION ALL

  SELECT created_at AS changed_at
  FROM returns
  WHERE business_date = ?

  UNION ALL

  SELECT MAX(
    created_at,
    updated_at,
    COALESCE(deleted_at, created_at)
  ) AS changed_at
  FROM expenses
  WHERE business_date = ?
)
```

Aturan:

- Transaksi/retur memakai `created_at`.
- Expense memakai `created_at`, `updated_at`, dan `deleted_at`.
- Expense yang dibuat setelah close tetapi langsung dihapus tetap membuat stale.
- Perubahan produk/kategori tidak membuat close stale.
- `closed_at` baru pada tutup ulang menghapus stale.
- Dashboard dan rekap menghitung stale saat query, tidak menyimpan flag.

### 4.5 Laporan — Rumus

Ringkasan periode:

```text
omzet_kotor      = Σ transactions.subtotal
diskon           = Σ transactions.discount_amount
omzet_bersih     = omzet_kotor - diskon
retur            = Σ returns.total_refund
penjualan_neto   = omzet_bersih - retur
hpp              = Σ transaction_items.line_cost - Σ returns.total_cost_refund
laba_kotor       = penjualan_neto - hpp
pengeluaran      = Σ expenses.amount (deleted_at IS NULL)
jumlah_transaksi = COUNT(transactions)
rata_rata        = roundHalfUp(omzet_bersih / jumlah_transaksi) bila > 0
```

Arus kas:

```text
kas_tunai_bersih     = penjualan_tunai - refund_tunai - pengeluaran_tunai
kas_non_tunai_bersih = penjualan_non_tunai - refund_non_tunai - pengeluaran_non_tunai
```

Aturan:

- Retur memakai `returns.business_date`, bukan tanggal transaksi asal.
- HPP memakai `line_cost` dan `total_cost_refund` snapshot.
- HPP boleh negatif bila retur periode melebihi penjualan periode.
- `rata_rata` memakai omzet bersih sebelum retur, sesuai PRD.
- `hasIncompleteCost` jika ada `transaction_items.unit_cost = 0` pada transaksi periode.
- Semua nilai integer; pembulatan hanya di TS dengan `roundHalfUp`.

Laporan produk per produk:

```text
qty_terjual   = Σ transaction_items.qty_milli
qty_retur     = Σ return_items.qty_milli
qty_neto      = qty_terjual - qty_retur
penjualan_neto = Σ line_total - Σ refund_amount
hpp           = Σ line_cost - Σ cost_refund
laba_kotor    = penjualan_neto - hpp
```

- Produk dengan hanya retur pada periode tetap tampil dengan qty neto negatif (D-08).
- Jika produk punya penjualan dan retur di periode, gabungkan.
- Nama produk dari `products.name`; fallback snapshot `transaction_items.product_name`.
- Urut `penjualan_neto DESC`, lalu nama.

Stok per tanggal:

```text
stock_at_date = products.stock_milli
                - Σ stock_movements.qty_change_milli
                  WHERE business_date > tanggal
```

- Hanya `track_stock = true`.
- Produk harus `created_at < endOfBusinessDateExclusiveIso(tanggal)`.
- Termasuk produk nonaktif.
- Stok minimum dan harga modal memakai nilai saat ini.
- Nilai stok = `roundHalfUp(stock_at_date × cost_price / 1000)`.
- Status kritis hanya untuk produk aktif dan `stock_at_date <= min_stock_milli`.
- Stok boleh negatif.

### 4.6 Dashboard

```text
penjualan_neto_hari_ini = omzet_bersih_hari_ini - retur_hari_ini
laba_kotor_hari_ini     = penjualan_neto_hari_ini - hpp_neto_hari_ini
pengeluaran_hari_ini    = Σ expenses.amount hari ini, deleted_at IS NULL
kas_seharusnya          = kas_awal + penjualan_tunai - refund_tunai - pengeluaran_tunai
```

- `kas_awal` dari `actual_cash` close terakhir sebelum hari ini; 0 jika tidak ada.
- Dashboard selalu memakai kas live, bukan snapshot lama (D-11).
- `closeStatus`: `none` (belum), `closed` (sudah, tidak stale), `stale` (usang).
- Top produk: qty neto hari ini (terjual - retur), hanya qty neto > 0, maksimal 3.
- Stok kritis: produk aktif, tracked, `stock_milli <= min_stock_milli`, maksimal 5.

---

## 5. Data Access dan Service

### 5.1 Expense Repository

`expense.repository.ts`:

```ts
export type ExpenseListFilters = {
  range: DateRange;
  categoryId: string | 'all';
  paymentMethod: 'all' | 'cash' | 'non_cash';
};

export type ExpenseCursor = { businessDate: string; createdAt: string; id: string };

listExpenses(db, filters, limit, cursor?): ExpenseListRow[];
findExpenseById(db, id): ExpenseRow | null;
insertExpense(tx, row): void;
updateExpense(tx, id, row, now): void;
softDeleteExpense(tx, id, now): void;
countExpensesForCategory(db, categoryId): number;
```

Aturan:

- `listExpenses` hanya `deleted_at IS NULL`.
- Urut `business_date DESC, created_at DESC, id DESC`.
- Keyset cursor `(business_date, created_at, id)`.
- Limit 50.
- `countExpensesForCategory` menghitung semua expense, termasuk yang soft-deleted.
- Tidak ada `SELECT *`; pilih kolom list.

### 5.2 Expense Category Repository

```ts
listExpenseCategoriesWithUsage(db): ExpenseCategoryUsage[];
findExpenseCategoryById(db, id): ExpenseCategoryRow | null;
findExpenseCategoryByName(db, name): ExpenseCategoryRow | null;
insertExpenseCategory(tx, row): void;
updateExpenseCategory(tx, id, name): void;
deleteExpenseCategory(tx, id): void;
```

`ExpenseCategoryUsage`:

```ts
{ id, name, isDefault, expenseCount }
```

- `expenseCount` termasuk soft-deleted.
- Unik case-insensitive dicek di service + index DB.

### 5.3 Daily Close Repository

```ts
findDailyClose(db, date): DailyCloseRow | null;
findLatestCloseBefore(db, date): DailyCloseRow | null;
findLatestCloseDate(db): BusinessDate | null;
listDailyCloses(db, limit, cursor?): DailyCloseHistoryRow[];
getCloseCashComponents(tx, date): CloseCashComponents;
getLatestMutationAtForDate(tx, date): string | null;
isDateStale(tx, date, closedAt): boolean;
upsertDailyClose(tx, row): void;
```

`CloseCashComponents`:

```ts
{
  cashSales, nonCashSales,
  cashRefunds, nonCashRefunds,
  cashExpenses, nonCashExpenses
}
```

- Penjualan memakai `transactions.total` dan `payment_method`.
- Refund memakai `returns.total_refund` dan `refund_method`.
- Pengeluaran memakai `expenses.amount` dan `payment_method`, hanya `deleted_at IS NULL`.
- Semua query dibatasi `business_date = ?`.
- `upsertDailyClose` memakai `onConflictDoUpdate` pada `business_date`; id lama dipertahankan.
- `closed_at` diganti `now` saat insert/reclose.
- `updated_at` = now.
- `listDailyCloses` limit 50, cursor `(business_date, id)`.
- `listDailyCloses` menghitung `isStale` di SQL yang sama, bukan N+1 per baris:

```sql
SELECT dc.*,
  EXISTS (
    SELECT 1 FROM (
      SELECT business_date, created_at AS changed_at
      FROM transactions
      UNION ALL
      SELECT business_date, created_at AS changed_at
      FROM returns
      UNION ALL
      SELECT business_date,
        MAX(created_at, updated_at, COALESCE(deleted_at, created_at)) AS changed_at
      FROM expenses
    ) m
    WHERE m.business_date = dc.business_date
      AND m.changed_at > dc.closed_at
  ) AS is_stale
FROM daily_closes dc
ORDER BY dc.business_date DESC
LIMIT ?;
```

- `isDateStale` membandingkan `closed_at` dengan hasil `getLatestMutationAtForDate`.

### 5.4 Expense Service

`expense.service.ts`:

```ts
export type ExpenseInput = {
  businessDate: string;
  categoryId: string;
  amount: number;
  paymentMethod: 'cash' | 'non_cash';
  note: string | null;
};

export function createExpense(deps, input): Result<{ id: string }>;
export function updateExpense(deps, id, input): Result<void>;
export function deleteExpense(deps, id): Result<void>;
export function listExpenseRows(db, filters, limit, cursor?): ExpenseListRow[];
```

Urutan create:

1. Zod: tanggal valid; amount integer > 0; categoryId; method valid; note max 200/null.
2. Tanggal tidak boleh masa depan.
3. Kategori harus ada.
4. `runInTransaction`: insert, `touchDataChanged`.
5. Return id.

Urutan update:

1. Expense aktif harus ada; jika tidak `EXPENSE_NOT_FOUND`.
2. Validasi input.
3. Jika `businessDate` berubah:
   - jika tanggal lama atau tanggal baru punya snapshot close → `EXPENSE_DATE_LOCKED`.
   - perubahan tanggal ke masa depan → `VALIDATION_FAILED`.
4. Kategori harus ada.
5. `runInTransaction`: update `updated_at`, `touchDataChanged`.
6. `updated_at` setelah close membuat close stale.

Urutan delete:

1. Expense aktif harus ada.
2. `runInTransaction`: set `deleted_at = now`, `updated_at = now`, touch.
3. Soft delete setelah close membuat close stale.
4. Expense yang sudah deleted → `EXPENSE_NOT_FOUND`.

Aturan:

- Edit nominal/kategori/metode/catatan setelah close boleh.
- Tanggal hanya boleh diubah jika kedua tanggal tidak punya snapshot.
- Expense dibuat pada tanggal yang sudah close boleh; close menjadi stale.
- Expense “Pembelian stok” tidak menambah HPP.
- Expense tunai mengurangi kas; non-tunai tidak.
- Tidak ada foto/recurring.

### 5.5 Expense Category Service

```ts
createExpenseCategory(deps, {name}): Result<{id}>;
renameExpenseCategory(deps, id, {name}): Result<void>;
deleteExpenseCategory(deps, id): Result<void>;
listExpenseCategoryRows(db): ExpenseCategoryUsage[];
```

Aturan:

- Nama trim, 1–50, unik case-insensitive.
- Create selalu `is_default = false`.
- Rename boleh untuk default/custom.
- Delete:
  - default → `EXPENSE_CATEGORY_DEFAULT`.
  - dipakai expense apa pun (termasuk deleted) → `EXPENSE_CATEGORY_IN_USE`.
  - custom tidak dipakai → hard delete.
- Touch `last_write_at`.
- Rename tidak membuat close stale.

### 5.6 Daily Close Service

`daily-close.service.ts`:

```ts
export type CloseFormData = {
  businessDate: string;
  existing: DailyCloseRow | null;
  lastClosedDate: BusinessDate | null;
  openingCash: number;
  actualCash: number | null;
  note: string | null;
  components: CloseCashComponents;
  expectedCash: number;
  isStale: boolean;
};

export type DailyCloseInput = {
  businessDate: string;
  openingCash: number;
  actualCash: number;
  note: string | null;
};

export type DailyCloseResult = {
  businessDate: string;
  expectedCash: number;
  difference: number;
};

export function getCloseFormData(db, date, clock): Result<CloseFormData>;
export function saveDailyClose(deps, input): Result<DailyCloseResult>;
```

`getCloseFormData`:

1. Validasi tanggal.
2. Baca snapshot existing.
3. Baca close terakhir sebelum tanggal.
4. Hitung komponen kas live.
5. `openingCash`:
   - existing snapshot → snapshot.openingCash,
   - selain itu close terakhir → close.actualCash,
   - tidak ada → 0.
6. `actualCash`/`note` dari snapshot existing, selain itu null.
7. Hitung expected cash live.
8. Hitung stale bila snapshot ada.
9. Return.

Urutan `saveDailyClose`:

1. Zod: tanggal valid; openingCash/actualCash integer >= 0; note max 200/null.
2. `runInTransaction`.
3. Baca snapshot existing.
4. Validasi `canCloseDate` dengan `MAX(business_date)` dan `hasSnapshot`.
5. Hitung komponen kas dari DB di dalam transaksi.
6. `expectedCash`; jika < 0 → `CLOSE_EXPECTED_NEGATIVE`.
7. `difference`.
8. Upsert snapshot:
   - id existing atau id baru,
   - `closed_at = now`,
   - `updated_at = now`.
9. Update `last_closed_business_date` jika tanggal > nilai sekarang; jangan turunkan.
10. `touchDataChanged`.
11. Return. Gunakan `CloseFormData` untuk prefill form; service tetap menghitung ulang komponen di dalam transaksi.

Aturan:

- Komponen kas tidak dikirim UI; dihitung server.
- UI hanya mengirim opening cash, actual cash, note.
- Reclose menimpa snapshot tanggal yang sama.
- Snapshot lama tidak disimpan sebagai history versi; hanya satu per tanggal.
- Tutup buku tidak mengubah transaksi/pengeluaran.
- Tutup buku boleh tanpa transaksi.
- Kas awal default dihitung dari:
  - snapshot existing → `snapshot.openingCash` (D-07),
  - selain itu close terakhir sebelum tanggal → `actualCash`,
  - tidak ada → 0.
- Prefill `actualCash`/`note` dari snapshot existing saat reclose.
- Tanggal default hari ini.

### 5.7 Close Recap

`getDailyCloseRecap(db, date): Result<DailyCloseRecap>`:

- Snapshot harus ada; jika tidak `CLOSE_NOT_FOUND`.
- `isStale = isCloseStale(closedAt, getLatestMutationAtForDate(date))`.
- Komponen snapshot dari row, bukan hitung ulang.
- Profil untuk header diambil di screen via `useBusinessProfile`.

`close-recap-text.ts`:

```ts
buildCloseRecapText(data, profile): string;
```

Isi teks:

- nama usaha, alamat/telepon jika ada,
- “REKAP TUTUP BUKU”,
- tanggal,
- kas awal,
- penjualan tunai/non-tunai,
- refund tunai/non-tunai,
- pengeluaran tunai/non-tunai,
- kas seharusnya,
- kas fisik,
- selisih,
- catatan,
- status “Perlu tutup ulang” jika stale,
- footer.

### 5.8 Error Mapping

| Situasi                        | Error                        |
| ------------------------------ | ---------------------------- |
| Expense tidak ditemukan        | `EXPENSE_NOT_FOUND`          |
| Tanggal expense masa depan     | `VALIDATION_FAILED`          |
| Tanggal expense terkunci close | `EXPENSE_DATE_LOCKED`        |
| Nominal <= 0                   | `VALIDATION_FAILED`          |
| Kategori expense tidak ada     | `EXPENSE_CATEGORY_NOT_FOUND` |
| Nama kategori duplikat         | `EXPENSE_CATEGORY_DUPLICATE` |
| Kategori default dihapus       | `EXPENSE_CATEGORY_DEFAULT`   |
| Kategori dipakai dihapus       | `EXPENSE_CATEGORY_IN_USE`    |
| Tanggal close tidak valid      | `CLOSE_DATE_INVALID`         |
| Close tidak ditemukan          | `CLOSE_NOT_FOUND`            |
| Kas seharusnya negatif         | `CLOSE_EXPECTED_NEGATIVE`    |
| Range tanggal invalid          | `ValidationError`            |
| Bug invariant                  | `InvariantError`             |

Error code baru ditambahkan ke `ErrorCode` dan ARCH catalog.

---

## 6. Read Model dan Query Layer

### 6.1 Prinsip Read Model

- `src/db/read-models/*` hanya read-only.
- Memakai `db.$client` (`SQLiteDatabase`) async.
- Semua input pengguna lewat parameter binding `?`.
- Tidak ada string interpolation.
- Kembalikan DTO datar.
- Tidak memakai Drizzle sync untuk agregat 100k.
- Tidak memanggil read model di render loop.
- Query baru diuji `EXPLAIN QUERY PLAN`.

### 6.2 Report Summary

```ts
export type ReportSummary = {
  from: string; to: string;
  grossSales: number; discount: number; netSales: number;
  returns: number; salesNet: number;
  cogs: number; grossProfit: number;
  expenses: number; transactionCount: number; averageTransaction: number;
  cashSales: number; nonCashSales: number;
  cashRefunds: number; nonCashRefunds: number;
  cashExpenses: number; nonCashExpenses: number;
  cashNet: number; nonCashNet: number;
  hasIncompleteCost: boolean;
};

getReportSummary(client, range): Promise<ReportSummary>;
```

Query:

1. Transaksi aggregate periode: subtotal, discount, total, count, cash/noncash sales.
2. Retur aggregate periode: total refund, cost refund, cash/noncash refunds.
3. Expense aggregate periode: total, cash/noncash, deleted_at IS NULL.
4. HPP warning `EXISTS` item `unit_cost = 0` pada transaksi periode.
5. Gabungkan di TS; hitung net/gross profit/average.

`omzet bersih` = gross - discount; `salesNet` = omzet bersih - returns. Dashboard memakai `salesNet`.

### 6.3 Report Transactions

```ts
export type ReportTransactionFilters = {
  range: DateRange;
};

export type ReportTransactionRow = {
  id: string; number: string; businessDate: string; createdAt: string;
  total: number; paymentMethod: PaymentMethod; status: TransactionStatus; itemCount: number;
};

getReportTransactions(client, filters, limit, cursor?): Promise<{
  rows: ReportTransactionRow[];
  total: number;
  count: number;
  nextCursor: { createdAt: string; id: string } | null;
}>;
```

- `total = SUM(transactions.total)` periode (D-04).
- `count = COUNT(*)`.
- Keyset `(created_at, id)`.
- Limit 50.
- Route row tap ke `/transaksi/[id]`.
- Tidak mengimpor service/repository sales.

### 6.4 Report Products

```ts
export type ReportProductRow = {
  productId: string | null;
  name: string;
  sku: string | null;
  qtySoldMilli: number;
  qtyReturnedMilli: number;
  qtyNetMilli: number;
  salesNet: number;
  cogs: number;
  grossProfit: number;
  returnValue: number;
};

getReportProducts(client, range, limit, offset): Promise<{
  rows: ReportProductRow[];
  hasIncompleteCost: boolean;
}>;
```

- CTE `sold` dan `returned`; full outer union via `COALESCE`/`UNION`.
- Return-only rows included.
- Group by product.
- Sort sales net desc, name.
- Limit/offset 50.
- HPP warning sama dengan summary.

### 6.5 Report Stock

```ts
export type ReportStockRow = {
  id: string; name: string; unit: string; isActive: boolean;
  stockMilli: number; minStockMilli: number; costPrice: number;
  stockValue: number; isCritical: boolean;
};

getReportStock(client, date, limit, offset): Promise<{
  rows: ReportStockRow[];
  totalCount: number;
  totalValue: number;
}>;
```

- CTE `future`:
  `SELECT product_id, SUM(qty_change_milli) FROM stock_movements WHERE business_date > ? GROUP BY product_id`
- `stockAtDate = p.stock_milli - COALESCE(future.change, 0)`.
- Filter `p.track_stock = 1` dan `p.created_at < endOfBusinessDateExclusiveIso(date)`.
- Include inactive.
- Value dan critical dihitung di TS dari row.
- Sort active desc, name asc.
- Limit/offset 50.
- Total value dihitung dari **semua** row, bukan hanya page; query aggregate terpisah atau tanpa limit.

### 6.6 Report Expenses

```ts
export type ExpenseReportRow = {
  categoryId: string; categoryName: string;
  cash: number; nonCash: number; total: number; count: number;
};

getReportExpenses(client, range): Promise<{
  total: number; cashTotal: number; nonCashTotal: number; count: number;
  categories: ExpenseReportRow[];
}>;
```

- `deleted_at IS NULL`.
- Group by kategori.
- Cash/noncash totals.
- Urut total desc.

### 6.7 Dashboard Read Model

```ts
export type DashboardData = {
  date: string;
  salesNet: number;
  transactionCount: number;
  grossProfit: number;
  expenses: number;
  expectedCash: number;
  closeStatus: 'none' | 'closed' | 'stale';
  closeActualCash: number | null;
  productCount: number;
  todayTransactionCount: number;
  criticalStock: CriticalStockRow[];
  topProducts: Array<{ id: string | null; name: string; qtyNetMilli: number }>;
};

getDashboardData(client, date): Promise<DashboardData>;
```

- Summary memakai `getReportSummary` atau query harian ekuivalen.
- `salesNet` setelah retur.
- `expectedCash` live.
- `closeStatus` dari close row + latest mutation.
- `criticalStock` limit 5, aktif/tracked/stock <= min.
- `topProducts` qty neto > 0, limit 3.
- `productCount` dan `todayTransactionCount` untuk empty state.
- Tidak memakai `last_write_at`.

### 6.8 Performance

- `EXPLAIN QUERY PLAN` untuk:
  - summary transaksi/retur/expense,
  - product report,
  - stock report future delta,
  - dashboard top products.
- Target laporan 100k transaksi < 2 detik.
- Fixture 100k dijalankan manual/`RUN_REPORT_PERF=1`, bukan default CI.
- Test fungsional tetap memakai fixture kecil.
- Tidak ada N+1; maksimal 4 query per laporan summary.

### 6.9 Query Keys

Tambahkan:

```ts
dashboard: (date: BusinessDate) => ['dashboard', date] as const,

expenses: {
  all: ['expenses'] as const,
  list: (filters: ExpenseListFilters) => ['expenses', 'list', filters] as const,
  detail: (id: string) => ['expenses', 'detail', id] as const,
  categories: ['expenses', 'categories'] as const,
},

dailyClose: {
  detail: (date: BusinessDate) => ['daily-close', 'detail', date] as const,
  history: ['daily-close', 'history'] as const,
  recap: (date: BusinessDate) => ['daily-close', 'recap', date] as const,
},

reports: {
  all: ['reports'] as const,
  summary: (range: DateRange) => ['reports', 'summary', range] as const,
  transactions: (filters: ReportTransactionFilters) =>
    ['reports', 'transactions', filters] as const,
  products: (range: DateRange) => ['reports', 'products', range] as const,
  stock: (date: BusinessDate) => ['reports', 'stock', date] as const,
  expenses: (range: DateRange) => ['reports', 'expenses', range] as const,
},
```

- Filter dinormalisasi sebelum key.
- DateRange serializable.
- Tidak ada `Date`, class, fungsi.

### 6.10 Hooks

| Hook                             | Tipe     | Query                  |
| -------------------------------- | -------- | ---------------------- |
| `useDashboard(date)`             | query    | `dashboard`            |
| `useExpenseList(filters)`        | infinite | `expenses.list`        |
| `useExpense(id)`                 | query    | `expenses.detail`      |
| `useExpenseCategories()`         | query    | `expenses.categories`  |
| `useCreateExpense()`             | mutation | —                      |
| `useUpdateExpense()`             | mutation | —                      |
| `useDeleteExpense()`             | mutation | —                      |
| `useCreateExpenseCategory()`     | mutation | —                      |
| `useRenameExpenseCategory()`     | mutation | —                      |
| `useDeleteExpenseCategory()`     | mutation | —                      |
| `useDailyClose(date)`            | query    | `dailyClose.detail`    |
| `useDailyCloseHistory()`         | infinite | `dailyClose.history`   |
| `useDailyCloseRecap(date)`       | query    | `dailyClose.recap`     |
| `useSaveDailyClose()`            | mutation | —                      |
| `useReportSummary(range)`        | query    | `reports.summary`      |
| `useReportTransactions(filters)` | infinite | `reports.transactions` |
| `useReportProducts(range)`       | infinite | `reports.products`     |
| `useReportStock(date)`           | infinite | `reports.stock`        |
| `useReportExpenses(range)`       | query    | `reports.expenses`     |

- Semua `enabled` jika `db`/`client` ada.
- Read model query langsung async; service mutation memakai `unwrapResult`.
- `retry:false`, `networkMode:'always'` dari client.
- Dashboard `useFocusEffect` memanggil `refetch`/invalidate.

### 6.11 Invalidasi

| Mutasi                        | Invalidasi                                                                                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expense create/update/delete  | `expenses.all`, `expenses.categories`, `dailyClose.detail(date)`, `dailyClose.history`, `dailyClose.recap(date)`, `dashboard`, `reports.all`, `reports.expenses` |
| Kategori create/rename/delete | `expenses.categories`, `expenses.all`, `reports.expenses`, `dashboard`                                                                                           |
| Tutup buku simpan             | `dailyClose.detail(date)`, `dailyClose.history`, `dailyClose.recap(date)`, `dashboard`                                                                           |
| Checkout/retur (M2)           | tambah `dashboard`, `reports.all`, `dailyClose.detail(today)`, `dailyClose.history`, `dailyClose.recap(today)`                                                   |
| Produk create/update/active   | tambah `dashboard`, `reports.stock`, `reports.products`                                                                                                          |
| Penyesuaian stok              | tambah `dashboard`, `reports.stock`                                                                                                                              |
| Profil usaha                  | `dailyClose.recap` prefix, `settings.profile`, `receipts.profile`                                                                                                |
| Reset data                    | `queryClient.clear()`                                                                                                                                            |

- Invalidate key prefix, bukan key manual di komponen.
- Close stale tidak disimpan; invalidasi memaksa recap/history/dashboard query ulang.

---

### 6.12 Types Inti

```ts
export type PaymentMethod = 'cash' | 'qris' | 'transfer';
export type TransactionStatus = 'paid' | 'partially_returned' | 'fully_returned';

export type ExpenseListRow = {
  id: string; businessDate: string; categoryId: string; categoryName: string;
  amount: number; paymentMethod: 'cash' | 'non_cash'; note: string | null;
  createdAt: string; updatedAt: string;
};

export type ExpenseCategoryUsage = {
  id: string; name: string; isDefault: boolean; expenseCount: number;
};

export type DailyCloseRow = {
  id: string; businessDate: string;
  openingCash: number; cashSales: number; nonCashSales: number;
  cashRefunds: number; nonCashRefunds: number;
  cashExpenses: number; nonCashExpenses: number;
  expectedCash: number; actualCash: number; difference: number;
  note: string | null; closedAt: string; updatedAt: string;
};

export type DailyCloseHistoryRow = DailyCloseRow & { isStale: boolean };

export type DailyCloseRecap = DailyCloseRow & { isStale: boolean };

export type ReportTransactionRow = {
  id: string; number: string; businessDate: string; createdAt: string;
  total: number; paymentMethod: PaymentMethod; status: TransactionStatus;
  itemCount: number;
};
```

`CriticalStockRow` memakai tipe inventory yang sudah ada. `PaymentMethod`/`TransactionStatus` dimiliki sales; reports mendefinisikan union lokal yang sama agar tidak mengimpor runtime sales.

## 7. Navigasi

### 7.1 Route Baru

| Route                              | Screen                    |
| ---------------------------------- | ------------------------- |
| `/laporan`                         | `ReportHubScreen`         |
| `/laporan/ringkasan`               | `ReportSummaryScreen`     |
| `/laporan/transaksi`               | `ReportTransactionScreen` |
| `/laporan/produk`                  | `ReportProductScreen`     |
| `/laporan/stok`                    | `ReportStockScreen`       |
| `/laporan/pengeluaran`             | `ReportExpenseScreen`     |
| `/pengeluaran`                     | `ExpenseListScreen`       |
| `/pengeluaran/baru`                | `ExpenseFormScreen`       |
| `/pengeluaran/[id]`                | `ExpenseFormScreen`       |
| `/pengaturan/kategori-pengeluaran` | `ExpenseCategoryScreen`   |
| `/tutup-buku`                      | `DailyCloseScreen`        |
| `/tutup-buku/riwayat`              | `DailyCloseHistoryScreen` |
| `/tutup-buku/ringkasan/[date]`     | `DailyCloseRecapScreen`   |

`RootNavigator` menambah Stack screen. Form pengeluaran `presentation:'modal'`; kategori pengeluaran modal; sisanya stack normal.

### 7.2 Titik Masuk

- Dashboard quick actions: Kasir, Tambah Produk, Pengeluaran, Tutup Buku.
- Dashboard close status → `/tutup-buku`.
- Dashboard stok kritis → `/produk/[id]`.
- Tab Laporan → `/laporan`.
- Pengaturan → Kategori Pengeluaran.
- Expense list → tambah/edit.
- Close screen → riwayat.
- Close history row → recap.
- Setelah close simpan → `replace('/tutup-buku/ringkasan/[date]')`.
- Recap “Tutup Ulang” → `/tutup-buku?date=YYYY-MM-DD`.
- Report transaction row → `/transaksi/[id]`.

### 7.3 Guard

- Route M3 tidak dirender saat PIN locked (RootNavigator).
- Params tanggal divalidasi; invalid → ErrorState/redirect.
- Custom range invalid ditolak sebelum query.
- Recap/date close tanpa snapshot → `CLOSE_NOT_FOUND` + ErrorState.

---

## 8. UI dan Komponen

### 8.1 Aturan Spacing

Wajib:

- Layar memakai padding horizontal 16 dan gap 12–16.
- Card padding 16.
- Form field gap 6–8; antar-section 16.
- Tombol utama 48; input 48; kas fisik 56.
- Baris report minimal 48; padding vertical 12.
- Jangan menempelkan teks tanpa gap; jangan memakai margin negatif.
- Angka tabular, rata kanan pada nilai uang.
- Light/dark/font 1.3 tidak boleh memotong tombol/label.

### 8.2 Komponen Baru

| Komponen              | Kontrak                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `DatePickerSheet`     | Modal kalender single/range, bulan prev/next, disable future, today marker, Terapkan/Batal, testID |
| `DateRangeChips`      | Chip Hari ini/7 hari/Bulan ini/Custom; custom membuka picker                                       |
| `ReportRow`           | Label/value, angka tabular rata kanan, divider, total variant                                      |
| `DashboardMetricCard` | Label, nilai, ikon, helper; padding 16                                                             |
| `QuickActions`        | 4 aksi ikon+label, touch 44                                                                        |
| `CloseStatusCard`     | Status belum/sudah/usang + CTA                                                                     |
| `ExpenseRow`          | Tanggal, kategori, catatan, metode, nominal; 72 min                                                |
| `CloseSummary`        | Baris komponen kas + total; read-only; padding 16, gap 8                                           |
| `CloseRecapDocument`  | Dokumen putih hitam untuk PNG; padding 24                                                          |
| `HppWarning`          | Card warning-soft + teks “HPP belum lengkap”                                                       |

Gunakan token; tidak ada hex langsung. `CloseRecapDocument` selalu putih/hitam seperti receipt.

### 8.3 Beranda

Urutan:

```text
Header: logo + nama usaha
Tanggal hari ini
[Penjualan neto] [Transaksi]
[Laba kotor]     [Pengeluaran]
[Kas seharusnya full width]
Aksi cepat: Kasir | Tambah Produk | Pengeluaran | Tutup Buku
Status tutup buku
Stok kritis (maks 5)
Produk terlaris (maks 3)
Checklist (jika belum dismiss)
```

Aturan:

- Card omzet label **Penjualan neto** (D-09).
- Stok kritis tap → detail produk.
- Top produk menampilkan qty neto; jika kosong, empty kecil “Belum ada penjualan hari ini.”
- Close status:
  - `none`: “Belum tutup buku” + CTA Tutup Buku.
  - `closed`: “Sudah ditutup” + CTA Lihat Rekap.
  - `stale`: “Perlu tutup ulang” + CTA Tutup Ulang.
- Empty state:
  - `productCount = 0`: Card “Belum ada produk. Tambah produk pertama.” + aksi.
  - `todayTransactionCount = 0`: Card “Belum ada transaksi hari ini. Buka Kasir.” + aksi.
  - Ringkasan tetap tampil dengan nilai 0.
- Refresh saat layar aktif (`useFocusEffect`).
- Loading skeleton; error ErrorState.

### 8.4 Pengeluaran

List:

- Header “Pengeluaran”, back, add.
- Filter date chips + custom; kategori `Select`; metode chips Semua/Tunai/Non-tunai.
- Default Bulan ini.
- Row: tanggal, kategori, catatan (max 1 line), badge metode, nominal.
- Tap row → edit.
- Empty state + Tambah Pengeluaran.
- Pagination 50.

Form:

- Header “Pengeluaran Baru”/“Ubah Pengeluaran”.
- Tanggal: tombol date picker; helper “Tidak boleh tanggal masa depan.”
- Kategori Select + link “Kelola kategori”.
- Nominal CurrencyInput; >0.
- Metode: Tunai / Non-tunai cards.
- Catatan opsional max 200.
- Simpan 48 sticky.
- Edit: Hapus dengan ConfirmDialog.
- Jika tanggal terkunci close: date button disabled + helper “Tanggal sudah tercakup tutup buku.”
- Dirty leave confirm.
- Setelah simpan → back; setelah hapus → back.

Kategori:

- Header “Kategori Pengeluaran”, back, add.
- Row: nama, badge Default/Custom, jumlah expense, edit, delete.
- Default delete disabled.
- Custom dipakai delete disabled/toast.
- Tambah/rename modal Input max 50.
- Delete ConfirmDialog.

### 8.5 Tutup Buku

Form:

- Header “Tutup Buku”, back, history action.
- Tanggal picker; valid dates saja; default hari ini.
- Stale banner jika snapshot ada dan stale.
- Ringkasan kas:
  - Kas awal (CurrencyInput, editable),
  - Penjualan tunai/non-tunai,
  - Refund tunai/non-tunai,
  - Pengeluaran tunai/non-tunai,
  - Kas seharusnya bold.
- Kas fisik CurrencyInput 56 besar.
- Card selisih:
  - 0 success “Pas”.
  - <0 danger “Kurang RpX”.
  - >0 warning “Lebih RpX”.
- Catatan opsional max 200.
- Simpan sticky 48; label “Simpan Tutup Buku” atau “Tutup Ulang”.
- Reclose → ConfirmDialog.
- Kas fisik kosong/invalid → disabled.
- Expected negatif → inline error, save disabled.
- Sukses → replace recap.

Riwayat:

- Header “Riwayat Tutup Buku”, back.
- Row tanggal, kas seharusnya, kas fisik, selisih, status.
- Pagination 50.
- Tap → recap.
- Empty state + Tutup Buku.

Rekap:

- Header “Rekap Tutup Buku”, close.
- CloseRecapDocument putih: nama usaha, alamat/telepon dari `useBusinessProfile`, tanggal, komponen, kas seharusnya/fisik/selisih, catatan, jam tutup, status stale.
- Tombol Bagikan PNG, Bagikan Teks, Tutup Ulang.
- PNG 720 via view-shot; hapus temp.
- Share gagal → toast; data tetap.
- TestID `close.receipt.share.png`, `close.receipt.share.text`, `close.receipt.close`.
- Putih di dark mode.

### 8.6 Copy Status

Gunakan copy:

- Belum tutup: “Belum tutup buku”.
- Sudah tutup: “Sudah ditutup”.
- Stale: “Perlu tutup ulang”.
- Selisih 0: “Pas”.
- Selisih negatif: “Kurang RpX”.
- Selisih positif: “Lebih RpX”.
- HPP: “HPP belum lengkap. Periksa harga modal produk yang terjual.”
- Expense date locked: “Tanggal sudah tercakup tutup buku.”
- Close invalid: “Tanggal tidak bisa ditutup. Pilih hari ini atau tanggal setelah tutup buku terakhir.”
- Expected negative: “Kas seharusnya negatif. Periksa kas awal dan pengeluaran.”

### 8.7 Laporan

Hub:

- Header “Laporan”.
- 5 ListItem/Card: Ringkasan, Riwayat Transaksi, Penjualan Produk, Stok, Pengeluaran.
- Ikon Lucide, deskripsi singkat.
- TestID `report.hub.<name>`.

Report shell:

- Header title + back.
- Date range chips + custom; default Bulan ini.
- `DatePickerSheet` custom.
- Loading/error/empty.
- HPP warning jika ada.
- Tidak ada chart/export.

Ringkasan:

- 4 metric card: Omzet bersih, Penjualan neto, Laba kotor, Pengeluaran.
- Detail rows: Omzet kotor, Diskon, Retur, HPP, Jumlah transaksi, Rata-rata.
- Arus kas: Tunai, Non-tunai.
- HPP warning.
- Empty state jika semua nol dan tidak ada transaksi/retur/expense.

Riwayat Transaksi:

- Card total: Omzet bersih + jumlah transaksi.
- List row 50/page, keyset.
- Row: nomor, waktu, total, metode, status.
- Tap → detail.
- Load more.
- Empty state.

Penjualan Produk:

- HPP warning.
- Rows per produk: nama, qty terjual/retur/neto, penjualan neto, HPP, laba.
- Qty neto negatif tampil danger/teks.
- Pagination 50.
- Empty.

Stok:

- Date chips: Hari ini, 7 hari lalu, Awal bulan, Pilih tanggal; default Hari ini.
- Summary: jumlah produk, total nilai stok.
- Row: nama, stok/satuan, min, status kritis/habis, aktif/nonaktif, nilai.
- Hanya tracked.
- Pagination 50.
- Empty.

Pengeluaran:

- Metric: Total, Tunai, Non-tunai.
- Row kategori: nama, jumlah transaksi, tunai, non-tunai, total.
- Empty.

### 8.8 TestID Minimum

```text
dashboard.metric.sales-net
dashboard.metric.transactions
dashboard.metric.gross-profit
dashboard.metric.expenses
dashboard.metric.expected-cash
dashboard.quick.cashier
dashboard.quick.add-product
dashboard.quick.expense
dashboard.quick.close
dashboard.close.status
dashboard.close.cta
dashboard.stock.<productId>
dashboard.top.<productId>

expense.list.add
expense.list.filter.today
expense.list.filter.7d
expense.list.filter.month
expense.list.filter.custom
expense.list.category
expense.list.method.<method>
expense.row.<id>
expense.form.date
expense.form.category
expense.form.amount
expense.form.method.cash
expense.form.method.non_cash
expense.form.note
expense.form.save
expense.form.delete
expense.category.add
expense.category.row.<id>
expense.category.edit.<id>
expense.category.delete.<id>

close.date
close.opening-cash
close.actual-cash
close.note
close.save
close.history.row.<date>
close.receipt.share.png
close.receipt.share.text
close.receipt.close
close.receipt.reclose

report.hub.summary
report.hub.transactions
report.hub.products
report.hub.stock
report.hub.expenses
report.range.today
report.range.7d
report.range.month
report.range.custom
report.summary.hpp-warning
report.product.row.<productId>
report.stock.row.<productId>
report.expense.row.<categoryId>
report.transaction.row.<id>
date-picker.prev
date-picker.next
date-picker.day.<YYYY-MM-DD>
date-picker.apply
date-picker.cancel
```

---

## 9. Epics dan Acceptance

### 9.1 M3-E1 — Pengeluaran

Deliverable:

- List/filter, form tambah/edit, soft delete.
- Kategori default/custom.
- Kas tunai/non-tunai.
- Date lock.

Acceptance:

- [ ] AC-014 pengeluaran tunai menurunkan kas.
- [ ] Pengeluaran non-tunai tidak mengubah kas tunai.
- [ ] Nominal 0 ditolak.
- [ ] Hapus mengembalikan kas dan hilang dari laporan.
- [ ] Kategori dipakai (termasuk deleted) tidak bisa dihapus.
- [ ] Default tidak bisa dihapus.
- [ ] Edit setelah close boleh; tanggal terkunci.
- [ ] Soft delete setelah close membuat stale.

### 9.2 M3-E2 — Tutup Buku

- [ ] AC-015 close.
- [ ] AC-016 selisih.
- [ ] AC-017 tutup ulang/stale.
- [ ] Kas awal dari close sebelumnya.
- [ ] Reclose memakai opening snapshot lama.
- [ ] Expected negatif ditolak.
- [ ] Riwayat + share PNG/teks.
- [ ] Tutup buku tidak mengunci transaksi.

### 9.3 M3-E3 — Laporan

- [ ] AC-012 laba kotor.
- [ ] AC-013 HPP warning.
- [ ] AC-025 stok historis.
- [ ] AC-026 filter 7 hari.
- [ ] 5 laporan.
- [ ] Filter custom inclusive.
- [ ] Product report return-only row.
- [ ] Expense report deleted excluded.
- [ ] Pagination.
- [ ] Laporan 100k <2s (manual perf).

### 9.4 M3-E4 — Dashboard

- [ ] Ringkasan hari ini.
- [ ] Penjualan neto setelah retur.
- [ ] Quick actions.
- [ ] Close status none/closed/stale.
- [ ] Stok kritis max 5.
- [ ] Top 3 net retur.
- [ ] Checklist.
- [ ] Empty state.
- [ ] Refresh on focus.

### 9.5 M3-E5 — Read Model & Index

- [ ] Read model async.
- [ ] Query plan memakai index.
- [ ] Tidak ada N+1.
- [ ] Index migration.
- [ ] Tidak ada tabel/kolom baru.
- [ ] 100k fixture manual.

### 9.6 M3-E6 — Test/E2E

- [ ] Unit daily close, range, report formulas.
- [ ] DB expense, category, close, stale, reports.
- [ ] Component date picker, expense form, close summary, report rows.
- [ ] Maestro expense, close, reports, dashboard.
- [ ] `npm run check`.
- [ ] `expo-doctor`.
- [ ] Device emulator.

---

## 10. Test Plan

### 10.1 Unit

| File                                   | Kasus                                                             |
| -------------------------------------- | ----------------------------------------------------------------- |
| `date-range.node.test.ts`              | today, 7d, month-to-date, custom invalid/future/inclusive         |
| `stock-point.node.test.ts`             | mapping chip stok                                                 |
| `daily-close.node.test.ts`             | expected cash, difference, negative expected, stale, canCloseDate |
| `close-recap-text.node.test.ts`        | tunai/noncash, stale, note                                        |
| `report-formulas.node.test.ts`         | summary, average, HPP warning, product net, return-only           |
| `expense.schema.node.test.ts`          | amount, date, note                                                |
| `expense-category.schema.node.test.ts` | name trim/unique                                                  |

### 10.2 DB

- Expense create/update/delete; date lock; category usage including deleted.
- Category default delete rejected; custom delete blocked if used.
- Close components cash/noncash; expected/difference; reclose overwrite; opening cash.
- Stale transaksi/retur/expense create/update/delete.
- Close no transaction; expected negative.
- Report summary fixture; returns outside period; expense deleted excluded.
- Product report return-only, multiple returns.
- Stock report past date, inactive, untracked excluded, future movement excluded.
- Report transaction keyset and total.
- Dashboard summary/top/critical/close status.
- Index migration from empty and from M2 DB.
- 100k perf fixture (manual, `RUN_REPORT_PERF=1`).

### 10.3 Component

- DatePickerSheet single/range/future disabled.
- DateRangeChips custom.
- Expense form validation/method/date lock.
- Expense row.
- CloseSummary/difference/stale.
- Dashboard metrics/empty/close status.
- Report rows/HPP warning.

### 10.4 Maestro

- `m3-expense-cash.yaml`: setup M2, tambah expense tunai, list, report.
- `m3-expense-noncash.yaml`: transfer, kas tunai tidak berubah.
- `m3-expense-edit-delete.yaml`: edit amount, delete, category in use.
- `m3-close.yaml`: sale cash, close with actual, recap, share.
- `m3-close-reclose-stale.yaml`: close, sale, stale, reclose.
- `m3-report-summary.yaml`: sale + return + expense, summary.
- `m3-report-product-stock.yaml`: product report, stock date.
- `m3-report-filters.yaml`: today/7d/month/custom.
- `m3-dashboard.yaml`: metrics, quick actions, close status.

Gunakan `m2-cash-sale.yaml` sebagai subflow untuk data awal; clearState tiap flow.

### 10.5 Device

- Light/dark/font 1.3 for dashboard, expense, close, recap, reports.
- PNG share close.
- Date picker touch.
- Empty/loading/error.
- 100k performance manual.

---

## 11. Docs yang Wajib Diperbarui

- `docs/PRD.md`: DASH label, RPT stock single date, EXP default category, CLOSE stale.
- `docs/ARCHITECTURE.md`: routes, query keys, error codes, read models, indexes, invalidation, dashboard dependency.
- `docs/DESIGN_SYSTEM.md`: new components/gallery, spacing, state matrix.
- `docs/ROADMAP.md`: status M3.
- `docs/specifications/M3-FINANCE-REPORTS.md`: dokumen ini.
- `/dev/ui`: DatePickerSheet, DateRangeChips, ReportRow, MetricCard, ExpenseRow, CloseSummary.
- `AGENTS.md`: state M3.

---

## 12. Exit Gate M3

- [ ] Pengeluaran CRUD + filter + soft delete.
- [ ] Kategori default/custom.
- [ ] Tutup buku + selisih.
- [ ] Tutup ulang + stale.
- [ ] Rekap PNG/teks.
- [ ] 5 laporan.
- [ ] Dashboard.
- [ ] HPP warning.
- [ ] Filter custom inclusive.
- [ ] Laporan stok historis.
- [ ] AC-012..AC-017, AC-025, AC-026.
- [ ] Laporan 100k <2s (manual).
- [ ] `npm run check`.
- [ ] `expo-doctor`.
- [ ] Maestro M3.
- [ ] Demo dashboard/close/report di emulator.
- [ ] Share PNG/teks rekap close.
- [ ] Light/dark/font 1.3.

---

## 13. Review Focus

1. Stale close per tanggal: transaksi/retur/expense setelah `closed_at`.
2. Reclose opening cash dari snapshot lama.
3. Expense date lock: tanggal lama/baru yang sudah close.
4. Range inclusive dan timezone lokal.
5. Produk retur-only di laporan.
6. Stok historis: current stock minus future movements.
7. HPP warning hanya item terjual di periode.
8. Dashboard kas live vs snapshot lama.
9. 100k report index plan.
10. Close PNG di dark mode.

---

## 14. Risiko M3

| Risiko                          | Mitigasi                                                    |
| ------------------------------- | ----------------------------------------------------------- |
| Stale salah                     | Query max timestamp per tanggal + test create/update/delete |
| Reclose kehilangan opening cash | Prefill snapshot lama                                       |
| Expected cash negatif           | Error `CLOSE_EXPECTED_NEGATIVE`, bukan clamp                |
| Report rounding                 | Integer TS + fixture SQL vs domain                          |
| Return-only product             | CTE union + test                                            |
| Stock report future delta       | Ledger formula + test                                       |
| Custom range timezone           | Business date lokal + inclusive test                        |
| 100k lambat                     | Async read model + index + perf                             |
| Date picker UX                  | Internal calendar + future disabled                         |
| Category delete                 | Count all expenses including deleted                        |
| Dashboard stale                 | Invalidation + focus refetch                                |

---

## 15. Handoff M3

```text
Milestone: M3 Finance & Reports
Status:
Epic selesai:
Test:
Device:
Build ID:
Schema version:
Yang belum:
Risiko:
Next: M4 Backup & Reliability
```

---

## 16. Yang Tidak Boleh Dilakukan di M3

- Menambah grafik, export CSV/PDF, print.
- Menambah foto nota, recurring expense, purchase, pajak.
- Menambah tabel/kolom tanpa update spec + migration.
- Memakai sync Drizzle untuk agregat laporan berat.
- Memakai `last_write_at` global untuk stale close.
- Mengunci transaksi saat tutup buku.
- Mengubah `expected_cash` negatif menjadi 0.
- Menghapus default expense category.
- Menghapus expense dengan hard delete.
- Memakai `Alert.alert` untuk konfirmasi utama.
- Menaruh SQL/Drizzle di komponen/route.
- Memakai chart library atau dependency baru.

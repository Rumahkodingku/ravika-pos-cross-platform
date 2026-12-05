---
Nama Dokumen: "ROADMAP — RAVIKA POS"
Versi Dokumen: "1.0"
Status: "Approved — siap eksekusi"
Tanggal: "3 Desember 2026"
Dokumen Produk: "docs/PRD.md v1.0"
Dokumen Teknis: "docs/ARCHITECTURE.md v1.0"
Dokumen Desain: "docs/DESIGN_SYSTEM.md v1.0"
Model Eksekusi: "Solo developer + AI agent"
Format: "Milestone + estimasi minggu + exit gate"
Jalur Rilis: "Pilot 7 hari lalu publik"
---

# ROADMAP — RAVIKA POS

Dokumen ini adalah rencana eksekusi RAVIKA POS dari scaffold sampai rilis publik, lalu ekspansi P1–P3. Dokumen ini melengkapi `docs/PRD.md`, `docs/ARCHITECTURE.md`, dan `docs/DESIGN_SYSTEM.md`.

| Field          | Nilai                                      |
| -------------- | ------------------------------------------ |
| Nama Produk    | RAVIKA POS                                 |
| Versi Roadmap  | 1.0                                        |
| Status         | Approved — siap eksekusi                   |
| Tanggal        | 3 Desember 2026                            |
| Dokumen Produk | `docs/PRD.md` v1.0                         |
| Dokumen Teknis | `docs/ARCHITECTURE.md` v1.0                |
| Dokumen Desain | `docs/DESIGN_SYSTEM.md` v1.0               |
| Model Eksekusi | Solo developer + AI agent                  |
| Format         | Milestone + estimasi minggu + exit gate    |
| Jalur Rilis    | Pilot 7 hari, lalu publik                  |
| Granularitas   | Milestone → epic → deliverable → exit gate |

---

## Daftar Isi

| Bagian | Judul                | Isi                                           |
| ------ | -------------------- | --------------------------------------------- |
| 0      | Cara Membaca Dokumen | Kata kunci, aturan AI agent, urutan baca      |
| 1      | Ringkasan Eksekutif  | Baseline, asumsi, prinsip                     |
| 2      | Kondisi Saat Ini     | Apa yang sudah ada dan belum ada              |
| 3      | Peta Rilis           | Versi, tema, scope, exit gate                 |
| 4      | Dependency Graph     | Urutan milestone dan kritikal path            |
| 5      | Workstream           | Alur kerja produk, data, UI, QA, rilis        |
| 6      | Milestone MVP        | M0–M6 secara detail                           |
| 7      | MVP Exit Gate        | Kriteria rilis v1.0                           |
| 8      | Pilot Plan           | Rencana 7 hari dengan UMKM                    |
| 9      | Roadmap P1           | Grosir, operasional, data/cloud               |
| 10     | Roadmap P2           | Vertikal F&B, jasa, apotek, elektronik, scale |
| 11     | Roadmap P3           | Platform, cloud, pembayaran, akuntansi        |
| 12     | Estimasi dan Buffer  | Range waktu, asumsi, contingency              |
| 13     | Risiko               | Risiko, trigger, mitigasi, owner              |
| 14     | Metrik               | Metrik produk, teknis, per milestone          |
| 15     | AI Agent Protocol    | Cara mengeksekusi roadmap                     |
| 16     | Governance           | Change control dan status                     |
| 17     | Checklists           | Start, epic, exit, pilot, release             |
| 18     | Appendix             | Template, mapping, glossary, referensi        |

---

## 0. Cara Membaca Dokumen Ini

### 0.1 Kata Kunci Normatif

| Kata        | Arti              |
| ----------- | ----------------- |
| WAJIB       | Harus dipenuhi.   |
| TIDAK BOLEH | Dilarang.         |
| SEBAIKNYA   | Direkomendasikan. |
| BOLEH       | Opsional.         |

### 0.2 Status Milestone

| Status      | Arti                                 |
| ----------- | ------------------------------------ |
| Planned     | Belum dimulai.                       |
| In Progress | Sedang dikerjakan.                   |
| Blocked     | Menunggu keputusan atau dependency.  |
| In Review   | Implementasi selesai, menunggu gate. |
| Done        | Exit gate lulus.                     |
| Deferred    | Ditunda dengan alasan.               |

### 0.3 Aturan AI Agent

1. Baca `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, lalu dokumen ini.
2. Kerjakan satu milestone sampai exit gate lulus. Jangan lompat ke milestone berikutnya tanpa persetujuan.
3. Kerjakan satu epic sampai selesai. Jangan membuka banyak epic sekaligus.
4. Jangan mengimplementasikan P1/P2/P3 saat masih di P0.
5. Jangan menambah dependency, warna, font, atau pola UI tanpa pembaruan dokumen.
6. Setiap epic WAJIB punya referensi FR/AC dari PRD.
7. Setiap perubahan schema WAJIB lewat migration.
8. Setiap fitur non-trivial WAJIB punya test.
9. Setiap layar WAJIB dicek di light mode, dark mode, dan font scale 1.3.
10. Setiap akhir milestone WAJIB menjalankan `npm run check` dan demo di device.
11. Jika blocked lebih dari 1 hari, laporkan dan minta keputusan.
12. Jika scope berubah, update roadmap dan PRD. Jangan diam-diam menambah fitur.
13. Jangan memakai tanggal kalender sebagai komitmen. Gunakan urutan dan exit gate.
14. Jangan mengurangi pilot 7 hari.

### 0.4 Urutan Baca Cepat

**Untuk AI agent yang mulai bekerja:**

1. Bagian 0.3.
2. Bagian 1–5.
3. Milestone yang sedang aktif di Bagian 6.
4. Exit gate milestone.
5. Bagian 15.
6. Bagian 17 checklist.

**Untuk manusia yang memantau progres:**

1. Bagian 1–3.
2. Milestone aktif.
3. Bagian 12–14.
4. Bagian 16.

---

## 1. Ringkasan Eksekutif

### 1.1 Baseline

Roadmap ini dimulai dari kondisi:

- Repo masih scaffold Expo Router + Uniwind.
- Belum ada SQLite, Drizzle, Zustand, TanStack Query.
- Belum ada fitur bisnis.
- Dokumen PRD, Arsitektur, dan Design System sudah disetujui.
- Scope P0: 187 functional requirements dan 30 acceptance criteria.
- Eksekusi oleh satu developer dengan bantuan AI agent.

Estimasi MVP:

```text
Baseline: 13–19 minggu kerja penuh
Dengan buffer: 15–22 minggu
Pilot: 7 hari berturut-turut
Rilis publik: setelah pilot lulus
```

Angka ini bukan janji tanggal. Ini range perencanaan untuk satu developer full-time dengan bantuan AI.

### 1.2 Asumsi

| Asumsi          | Nilai                                   |
| --------------- | --------------------------------------- |
| Kapasitas       | Solo developer, 30–35 jam/minggu        |
| Bantuan         | AI agent untuk implementasi, test, docs |
| Platform        | Android saja                            |
| Perangkat uji   | Android 9 RAM 2GB, Android 14           |
| Jaringan        | Offline untuk fitur inti                |
| Hardware        | Tidak ada di P0                         |
| Scope           | P0 dari PRD                             |
| Pilot           | 1–3 UMKM                                |
| Tanggal rilis   | Tidak dikunci                           |
| Perubahan scope | Lewat change control                    |

### 1.3 Prinsip Eksekusi

1. **Vertical slice.** Setiap milestone menghasilkan aplikasi yang bisa dijalankan, bukan tumpukan layer setengah jadi.
2. **Data safety first.** Backup, restore, dan transaksi atomik tidak ditunda setelah pilot.
3. **Test bersamaan.** Test ditulis saat fitur dibuat, bukan setelah semua fitur selesai.
4. **P0 freeze.** Tidak ada fitur P1 di tengah MVP.
5. **Satu milestone, satu gate.** Jangan lanjut sebelum gate lulus.
6. **Estimasi adalah range.** Re-estimasi setelah M1 dan M4.
7. **Pilot bukan formalitas.** 7 hari pilot adalah gate rilis.
8. **AI mempercepat kode, bukan QA.** Review dan pengujian tetap manual.
9. **Desain dan data tidak boleh menyimpang.** Token, schema, dan query key mengikuti dokumen.
10. **Rilis kecil, perbaikan cepat.** Jangan menumpuk terlalu banyak perubahan sebelum rilis.

### 1.4 Yang Tidak Boleh Dilakukan

- Menambah fitur P1 sebelum v1.0.
- Menunda backup sampai setelah pilot.
- Menunda test rumus uang sampai akhir.
- Memakai `drizzle-kit push` di database aplikasi.
- Menambah printer, kamera, cloud, atau payment gateway di P0.
- Mengganti font/design system di tengah MVP.
- Mengurangi pilot 7 hari karena deadline.
- Merilis tanpa backup/restore round-trip.
- Merilis tanpa uji di perangkat 2GB.
- Menganggap AI-generated code otomatis benar.

---

## 2. Kondisi Saat Ini

### 2.1 Sudah Ada

| Item               | Status                           |
| ------------------ | -------------------------------- |
| PRD                | Selesai, `docs/PRD.md`           |
| Arsitektur         | Selesai, `docs/ARCHITECTURE.md`  |
| Design System      | Selesai, `docs/DESIGN_SYSTEM.md` |
| Logo               | `assets/logo.png` tersedia       |
| Expo scaffold      | Ada                              |
| Uniwind + Tailwind | Terpasang                        |
| Expo Router        | Terpasang                        |

### 2.2 Belum Ada

| Item                    | Status |
| ----------------------- | ------ |
| SQLite + Drizzle        | Belum  |
| Zustand                 | Belum  |
| TanStack Query          | Belum  |
| Design token CSS        | Belum  |
| Komponen UI             | Belum  |
| Schema database         | Belum  |
| Migration               | Belum  |
| Backup/restore          | Belum  |
| Test setup              | Belum  |
| EAS config              | Belum  |
| Logo varian putih/hitam | Belum  |
| App icon/splash         | Belum  |
| Fitur bisnis            | Belum  |

### 2.3 Implikasi

Roadmap WAJIB dimulai dari **M0 Foundation**. Tidak ada fitur bisnis yang boleh dimulai sebelum:

- dependency inti terpasang,
- database client dan migration runner jalan,
- design token dan komponen dasar ada,
- CI dan test setup jalan,
- app shell dan provider hidup,
- varian logo siap.

---

## 3. Peta Rilis

| Versi    | Tema              | Scope                                                                         | Exit                                        |
| -------- | ----------------- | ----------------------------------------------------------------------------- | ------------------------------------------- |
| v0.1     | Foundation        | Tooling, DB, app shell, design token, CI                                      | App boot + `/dev/ui` + preview build        |
| v0.2     | Catalog           | Onboarding, produk, kategori, stok, PIN                                       | Produk dan stok bisa dikelola               |
| v0.3     | POS               | Kasir, checkout, struk, transaksi, retur                                      | Jual, bayar, retur jalan                    |
| v0.4     | Finance           | Pengeluaran, tutup buku, laporan, dashboard                                   | Tutup buku dan 5 laporan akurat             |
| v0.5     | Reliability       | Backup, restore, reset, dark mode, a11y, performa                             | Backup/restore round-trip, device 2GB lulus |
| v1.0-rc  | Release Candidate | Regression, pilot, blocker fix                                                | Pilot 7 hari lulus                          |
| **v1.0** | **MVP Public**    | **P0 lengkap**                                                                | **Rilis publik**                            |
| v1.1     | Grosir            | Customer, supplier, purchase, utang, piutang, harga grosir                    | Purchase → stok → utang → pembayaran        |
| v1.2     | Operasional       | Barcode, printer, stock opname, park sale, split payment, item notes/discount | Toko fisik lebih cepat                      |
| v1.3     | Data & Cloud      | PPN, CSV, cloud backup, foto, recurring expense, enkripsi backup              | Data lebih lengkap dan aman                 |
| v2.x     | Vertikal          | F&B, jasa, apotek, elektronik, scale                                          | Modul vertikal terpilih                     |
| v3.x     | Platform          | Cloud sync, QRIS gateway, marketplace, akuntansi, API                         | Platform multi-device                       |

### 3.1 Status Tracking

**Current milestone:** M3 Finance & Reports — Done. Next: M4 Backup & Reliability.

Update tabel ini setiap akhir milestone. Jangan menandai Done tanpa exit gate.

| Milestone               | Status  | Mulai | Selesai | Catatan |
| ----------------------- | ------- | ----- | ------- | ------- |
| M0 Foundation           | Done | 3 Des 2026 | 3 Des 2026 | Gate lokal + CI hijau; device matrix fisik di M5 |
| M1 Catalog & Inventory  | Done | 3 Des 2026 | 4 Des 2026 | PR #1, CI 47238184830 hijau; Maestro + device gate lulus |
| M2 POS & Returns        | Done | 4 Des 2026 | 5 Des 2026 | 40 suite/181 test; Maestro 10 flow lulus di emulator Android 16/API 36; PNG share, dark, font 1.3 dicek |
| M3 Finance & Reports    | Done | 5 Des 2026 | 5 Des 2026 | 49 suite/223 test, Maestro 9 flow, 100k 1,6 dtk, APK 0.4.0 |
| M4 Backup & Reliability | Planned | —     | —       | —       |
| M5 QA & Pilot           | Planned | —     | —       | —       |
| M6 Public Release       | Planned | —     | —       | —       |
| P1.1 Grosir             | Planned | —     | —       | —       |
| P1.2 Operasional        | Planned | —     | —       | —       |
| P1.3 Data & Cloud       | Planned | —     | —       | —       |
| P2 Vertikal             | Planned | —     | —       | —       |
| P3 Platform             | Planned | —     | —       | —       |

---

## 4. Dependency Graph

```mermaid
flowchart TD
  M0[M0 Foundation<br/>1-2 minggu]
  M1[M1 Catalog & Inventory<br/>2-3 minggu]
  M2[M2 POS & Returns<br/>3-4 minggu]
  M3[M3 Finance & Reports<br/>2-3 minggu]
  M4[M4 Backup & Reliability<br/>2-3 minggu]
  M5[M5 QA & Pilot<br/>2-3 minggu]
  M6[M6 Public Release<br/>1 minggu]

  M0 --> M1
  M1 --> M2
  M2 --> M3
  M3 --> M4
  M4 --> M5
  M5 --> M6

  DS[Design System<br/>M0-M4] -.-> M0
  DS -.-> M1
  DS -.-> M2
  DS -.-> M3
  DS -.-> M4

  M6 --> P11[P1.1 Grosir]
  P11 --> P12[P1.2 Operasional]
  P12 --> P13[P1.3 Data & Cloud]
  P13 --> P2[P2 Vertikal]
  P2 --> P3[P3 Platform]
```

### 4.1 Critical Path

```text
M0 → M1 → M2 → M3 → M4 → M5 → M6
```

Yang tidak boleh dipotong:

- M0 database dan design token.
- M1 schema dan transaksi dasar.
- M2 checkout dan retur.
- M3 tutup buku dan laporan.
- M4 backup/restore.
- M5 pilot 7 hari.

### 4.2 Dependency Matrix

| Milestone | Depends On | Blocks |
| --------- | ---------- | ------ |
| M0        | —          | M1     |
| M1        | M0         | M2     |
| M2        | M1         | M3     |
| M3        | M2         | M4     |
| M4        | M3         | M5     |
| M5        | M4         | M6     |
| M6        | M5         | P1.1   |
| P1.1      | M6         | P1.2   |
| P1.2      | P1.1       | P1.3   |
| P1.3      | P1.2       | P2     |
| P2        | P1.3       | P3     |

### 4.3 Paralelisasi untuk Solo

Solo developer tidak benar-benar paralel. Yang boleh dilakukan:

- Menyiapkan aset logo/app icon saat M3–M4.
- Menyusun store listing/privacy policy saat M4–M5.
- Merekrut pilot saat M3–M4.
- Menulis dokumentasi saat fitur sedang diuji.

Yang tidak boleh:

- Mengerjakan P1 saat P0 belum lulus.
- Mengerjakan dua milestone sekaligus.
- Menunda test ke milestone berikutnya.

---

## 5. Workstream

| Workstream | Fokus                                     | Output                      |
| ---------- | ----------------------------------------- | --------------------------- |
| Product    | Scope, acceptance, prioritas              | PRD, roadmap, release notes |
| Data       | Schema, migration, repository, read model | Database yang konsisten     |
| App        | Screen, service, hook, state              | Fitur yang bisa dipakai     |
| Design     | Token, komponen, dark mode, a11y          | UI konsisten                |
| QA         | Unit, DB, component, E2E, device          | Bukti lulus                 |
| Release    | Build, signing, store, support            | APK/AAB publik              |

Untuk solo, workstream adalah topi yang berganti, bukan tim terpisah.

---

## 6. Milestone MVP

### 6.0 Ringkasan Milestone

| Milestone               |     Durasi | Tema                                 | Exit Gate                                       |
| ----------------------- | ---------: | ------------------------------------ | ----------------------------------------------- |
| M0 Foundation           | 1–2 minggu | Fondasi teknis dan desain            | App boot, DB init, `/dev/ui`, CI, preview build |
| M1 Catalog & Inventory  | 2–3 minggu | Onboarding, produk, stok, PIN        | Produk dan stok bisa dikelola                   |
| M2 POS & Returns        | 3–4 minggu | Jual, bayar, struk, retur            | Checkout dan retur lulus AC                     |
| M3 Finance & Reports    | 2–3 minggu | Pengeluaran, tutup buku, laporan     | 5 laporan dan tutup buku akurat                 |
| M4 Backup & Reliability | 2–3 minggu | Backup, restore, dark mode, performa | Round-trip dan device 2GB lulus                 |
| M5 QA & Pilot           | 2–3 minggu | Regression dan pilot 7 hari          | Pilot lulus tanpa data loss                     |
| M6 Public Release       |   1 minggu | Rilis publik                         | v1.0 live                                       |

Total baseline: **13–19 minggu**. Dengan buffer: **15–22 minggu**.

---

### 6.1 M0 — Foundation

**Durasi:** 1–2 minggu.

**Tujuan:** Membuat fondasi yang cukup untuk membangun fitur tanpa rework besar.

**Dependency:** —

#### Epics

| ID    | Epic                   | Deliverable                                    | Selesai Jika                         |
| ----- | ---------------------- | ---------------------------------------------- | ------------------------------------ |
| M0-E1 | Tooling dan dependency | Dependencies inti, versi terkunci, scripts     | `expo-doctor`, lint, typecheck jalan |
| M0-E2 | App shell dan provider | Root layout, tabs, providers, splash           | App boot dan tab tampil              |
| M0-E3 | Database foundation    | DB client, pragma, migration runner, seed      | Migration jalan dan data seed ada    |
| M0-E4 | Design foundation      | `global.css`, token, komponen dasar, `/dev/ui` | Token dan komponen tampil di device  |
| M0-E5 | Test dan CI            | Jest, RNTL, better-sqlite3, CI                 | CI hijau                             |
| M0-E6 | Release foundation     | `app.config.ts`, `eas.json`, preview build     | Preview APK terpasang                |
| M0-E7 | Logo dan aset          | Logo trim, putih, hitam, app icon, splash      | Semua varian ada dan tampil benar    |

#### M0-E1 — Tooling

- Pasang `expo-sqlite`, `drizzle-orm`, `drizzle-kit`, `drizzle-zod`.
- Pasang `zustand`, TanStack Query, Zod, RHF, date-fns.
- Pasang Expo modules: file-system, sharing, document-picker, crypto, splash, constants, updates.
- Pasang Reanimated, Worklets, Gesture Handler, Gorhom, FlashList, SVG, view-shot.
- Pasang Lucide.
- Pasang dev tools: Jest, RNTL, better-sqlite3, inline-import, ESLint, Prettier.
- Verifikasi Drizzle stable `0.45.4` dengan Expo SDK 57. Jika gagal, terapkan ADR-015.
- Konfigurasi `tsconfig` alias `@/*`, `babel.config.js`, `metro.config.js`.
- Tambah scripts `lint`, `typecheck`, `test`, `db:generate`, `db:check`, `check`.
- Tambah `.nvmrc` Node 22.

**Exit:**

- `npx expo-doctor` lulus.
- `npm run lint` lulus.
- `npm run typecheck` lulus.
- `npm test` lulus.
- Drizzle keputusan versi tercatat.

#### M0-E2 — App Shell

- `app.config.ts` dengan nama, slug, scheme `ravikapos`, package placeholder.
- `eas.json` profil development, preview, production.
- Root layout dengan `GestureHandlerRootView`, `SafeAreaProvider`, `QueryClientProvider`, `DatabaseProvider`, `ToastProvider`.
- Tabs: Beranda, Kasir, Produk, Laporan, Lainnya.
- Splash/loading saat DB init.
- Fatal error screen.
- Route guards placeholder untuk onboarding dan PIN.
- `global.css` diimpor di root layout.

**Exit:**

- App boot di Android.
- Tab bisa dibuka.
- DB init tidak crash.
- Splash hilang setelah init.

#### M0-E3 — Database Foundation

- `src/db/client.ts`.
- `src/db/database-manager.ts`.
- `PRAGMA journal_mode=WAL`, `foreign_keys=ON`, `busy_timeout=5000`, `synchronous=FULL`.
- Drizzle instance.
- `migrate()` dari `drizzle-orm/expo-sqlite/migrator`.
- `src/db/schema/` skeleton.
- `seedDefaultExpenseCategories`.
- `__drizzle_migrations` check.
- Pre-migration snapshot stub.
- `tests/helpers/test-db.ts` dengan better-sqlite3.

**Exit:**

- Migration pertama jalan.
- Seed kategori pengeluaran ada.
- Test DB bisa migrasi dari kosong.
- Backup stub bisa `serializeAsync`.

#### M0-E4 — Design Foundation

- `src/global.css` light/dark tokens.
- `src/ui/theme/tokens.ts`.
- Komponen dasar: Screen, Header, Button, IconButton, Input, Card, Badge, EmptyState, ErrorState, Skeleton.
- `cn` helper.
- `/dev/ui` gallery.
- Token swatch, typography, spacing, radius.
- Light/dark toggle di gallery.
- Font scale test.

**Exit:**

- Semua token tampil di `/dev/ui`.
- Light/dark tidak ada kontras rusak pada komponen dasar.
- Touch target 44dp.
- Komponen dasar dipakai di app shell.

#### M0-E5 — Test dan CI

- Jest dua project: node dan native.
- `better-sqlite3` test DB.
- CI GitHub Actions: install, expo-doctor, lint, typecheck, db:check, test.
- Test smoke app boot.
- Test migration dari kosong.

**Exit:**

- CI hijau.
- Test DB berjalan.
- Tidak ada test yang di-skip tanpa alasan.

#### M0-E6 — Release Foundation

- `app.config.ts` final untuk M0.
- `eas.json` profiles.
- EAS project ID.
- Preview APK build.
- Install di Android 9 dan 14.
- Catat versi dan build number.

**Exit:**

- Preview APK terpasang dan boot.
- Build berikutnya reproducible.

#### M0-E7 — Logo dan Aset

- Trim `assets/logo.png`.
- Buat `logo-mark-color`, `logo-mark-white`, `logo-mark-black`.
- Buat lockup light/dark.
- Buat app icon 1024×1024.
- Buat splash light/dark.
- Simpan di `assets/brand/`.
- Uji logo di header light/dark dan app icon mask.

**Exit:**

- Semua varian ada.
- Logo tidak pecah di ukuran 24dp.
- App icon tidak terpotong mask.
- Splash light/dark benar.

#### M0 Exit Gate

- [ ] App boot di Android.
- [ ] DB init dan migration jalan.
- [ ] Tabs tampil.
- [ ] `/dev/ui` tampil.
- [ ] Token light/dark tampil.
- [ ] Logo varian lengkap.
- [ ] Preview APK terpasang.
- [ ] CI hijau.
- [ ] `npm run check` lulus.
- [ ] Drizzle stable/RC decision tercatat.
- [ ] Tidak ada fitur P1.

---

### 6.2 M1 — Catalog & Inventory

**Durasi:** 2–3 minggu.

**Tujuan:** Pemilik bisa onboarding, mengelola produk, kategori, stok, dan PIN.

**Dependency:** M0.

#### Epics

| ID    | Epic                  | PRD Ref                     | Deliverable                            | Selesai Jika                   |
| ----- | --------------------- | --------------------------- | -------------------------------------- | ------------------------------ |
| M1-E1 | Full P0 schema        | 13.2                        | Semua tabel, relasi, index, constraint | Migration dari kosong lulus    |
| M1-E2 | Onboarding dan profil | SET-001..008, SET-017..018  | Wizard 3 langkah, profil usaha         | Onboarding selesai dan persist |
| M1-E3 | PIN                   | SET-009..014, SET-019       | PIN PBKDF2, lock, cooldown, reset      | Lock/unlock dan lupa PIN jalan |
| M1-E4 | Katalog produk        | PROD-001..019, CAT-001..006 | CRUD produk, kategori, favorit, aktif  | Produk tampil dan bisa diedit  |
| M1-E5 | Inventaris            | INV-001..014                | Stok, mutasi, penyesuaian, stok kritis | Ledger konsisten               |
| M1-E6 | Query layer           | ARCH 10                     | Query key, hook, invalidasi            | Data refresh setelah mutasi    |
| M1-E7 | Test                  | NFR-046                     | Unit + DB test                         | Rumus dan repository lulus     |

#### M1-E1 — Schema

- Semua tabel P0 dari PRD 13.2.
- `business_profile`, `app_settings`, `categories`, `products`.
- `transactions`, `transaction_items`, `returns`, `return_items`.
- `stock_movements`, `expense_categories`, `expenses`, `daily_closes`.
- Relasi Drizzle.
- Index dari PRD 13.4.
- Check constraint dari ARCH 8.7.
- Custom SQL untuk SKU/kategori case-insensitive.
- Seed kategori pengeluaran.
- Test migrasi dari kosong.

**Exit:**

- Schema sama dengan PRD.
- `drizzle-kit check` lulus.
- Test DB migrasi lulus.
- Tidak ada tabel P1 di P0.

#### M1-E2 — Onboarding dan Profil

- Wizard nama usaha, jenis usaha, PIN.
- Simpan progres onboarding.
- Profil usaha: nama, alamat, telepon, footer.
- Checklist Beranda.
- Guard onboarding.
- Edit profil di pengaturan.

**Exit:**

- Instalasi baru tidak bisa ke tab sebelum onboarding.
- Tutup app di tengah onboarding melanjutkan step.
- Profil tersimpan dan tampil di header.
- Footer struk default “Terima kasih”.

#### M1-E3 — PIN

- PBKDF2-SHA256, salt 16 byte, key 32 byte, 100.000 iterasi.
- Simpan `pin_hash`, `pin_salt`, `pin_iterations`, `pin_algo_version`.
- Lock cold start dan background >=5 menit.
- 5 salah → cooldown 30 detik.
- Lupa PIN dari lock screen: reset/restore.
- Reset dari pengaturan butuh PIN.

**Exit:**

- PIN benar membuka app.
- PIN salah 5 kali menahan 30 detik.
- Lupa PIN bisa reset/restore.
- Backup membawa PIN.

#### M1-E4 — Katalog

- Daftar produk, search, filter kategori/status.
- Form produk: nama, SKU, kategori, harga jual, modal, satuan, track stock, stok awal, stok minimum, favorit, aktif.
- SKU unik case-insensitive.
- Kategori CRUD.
- Produk dengan riwayat tidak bisa hard delete.
- Stok edit read-only; perubahan lewat penyesuaian.
- Favorit tampil di kasir.

**Exit:**

- Tambah produk stok 10.
- SKU duplikat ditolak.
- Produk nonaktif hilang dari kasir.
- Produk dengan transaksi tidak bisa hard delete.
- Kategori yang dipakai tidak bisa dihapus.

#### M1-E5 — Inventaris

- Stok berkurang saat jual, bertambah saat retur.
- Penyesuaian masuk/keluar dengan alasan.
- Ledger `stock_movements` dengan `stock_before`, `stock_after`.
- Stok kritis.
- Nilai stok.
- Stok negatif warning.
- Produk tanpa lacak stok tidak masuk laporan stok.

**Exit:**

- Jual 2 dari stok 10 → stok 8.
- Retur 1 → stok 9.
- Penyesuaian rusak 3 → stok 6.
- Ledger konsisten.
- Stok -1 tampil warning, bukan error.

#### M1-E6 — Query Layer

- Query keys dari ARCH 10.3.
- Hook produk, kategori, stok, profil, PIN.
- Invalidasi setelah mutasi.
- `networkMode: 'always'`.
- `retry: false`.
- Loading/error/empty state.
- `unwrapResult` adapter.

**Exit:**

- Setelah tambah produk, daftar dan kasir refresh.
- Setelah penyesuaian stok, dashboard dan laporan stok invalid.
- Tidak ada query key manual di komponen.

#### M1-E7 — Test

- Unit test money, qty, SKU, stok.
- DB test repository produk, kategori, stok.
- Component test form produk dan penyesuaian.
- Maestro onboarding, tambah produk, PIN.

**Exit:**

- `npm run check` lulus.
- Test DB dari kosong.
- Maestro flow dasar lulus.

#### M1 Exit Gate

- [x] Onboarding selesai.
- [x] PIN lock/unlock/cooldown.
- [x] Tambah/edit/nonaktif produk.
- [x] Kategori CRUD dengan aturan hapus.
- [x] Stok awal dan penyesuaian.
- [x] Ledger stok konsisten.
- [x] Stok kritis tampil.
- [x] Light/dark lulus.
- [x] Font scale 1.3 lulus.
- [x] `npm run check` lulus.
- [x] Demo produk + stok di device.
- [x] Tidak ada fitur kasir/transaksi.

---

### 6.3 M2 — POS & Returns

**Durasi:** 3–4 minggu.

**Tujuan:** Pemilik bisa menjual, membayar, membagikan struk, melihat transaksi, dan retur.

**Dependency:** M1.

#### Epics

| ID    | Epic         | PRD Ref                    | Deliverable                            | Selesai Jika               |
| ----- | ------------ | -------------------------- | -------------------------------------- | -------------------------- |
| M2-E1 | POS browsing | POS-001..004, POS-022      | Grid, search, kategori, favorit        | Produk aktif tampil        |
| M2-E2 | Cart         | POS-005..009, POS-023      | Tambah, qty desimal, hapus, total      | Cart akurat                |
| M2-E3 | Checkout     | POS-010..016, POS-018..021 | Diskon, tunai/non-tunai, simpan atomik | Transaksi tersimpan sekali |
| M2-E4 | Receipt      | POS-017, POS-024..026      | PNG + teks share                       | Struk bisa dibagikan       |
| M2-E5 | Riwayat      | TXN-001..009               | List, detail, struk ulang              | Riwayat akurat             |
| M2-E6 | Retur        | RET-001..017               | Retur sebagian/penuh                   | Stok dan uang konsisten    |
| M2-E7 | Test/E2E     | AC-003..010, 023, 024, 029 | Unit, DB, Maestro                      | Gate lulus                 |

#### M2-E1 — POS Browsing

- Grid produk aktif 2 kolom.
- Search nama/SKU debounce 200ms.
- Filter kategori.
- Favorit di atas.
- Stok dan satuan tampil.
- Produk nonaktif tidak tampil.
- Tap produk menambah cart.

**Exit:**

- 10.000 produk search <300ms p95.
- Grid tidak jank.
- Produk nonaktif tidak muncul.
- Favorit di atas.

#### M2-E2 — Cart

- Tambah produk, tap lagi menambah qty.
- Qty desimal 3 angka.
- Input menerima koma/titik.
- Hapus item.
- Kosongkan cart dengan konfirmasi.
- Subtotal, diskon, total.
- Cart bertahan saat pindah layar/background.
- Cart hilang saat force close (P0).

**Exit:**

- 0,5 kg × Rp15.000 = Rp7.500.
- Qty 0 ditolak.
- Cart tidak reset saat buka payment sheet.
- Total tabular.

#### M2-E3 — Checkout

- Diskon transaksi nominal/persen.
- Diskon tidak melebihi subtotal.
- Payment cash: uang diterima, kembalian.
- Payment QRIS/Transfer: konfirmasi lunas.
- Simpan transaksi + item + stock + nomor.
- Atomic.
- Double submit dicegah.
- Stok negatif warning.
- Harga tidak bisa diedit.
- Empty cart tidak bisa checkout.

**Exit:**

- AC-003 cash.
- AC-004 non-cash.
- AC-005 qty desimal.
- AC-006 stok negatif.
- AC-007 diskon.
- AC-023 double tap.
- AC-024 force close.
- Checkout p95 <500ms.

#### M2-E4 — Receipt

- Preview struk.
- PNG 720px.
- Teks share.
- Share sheet Android.
- Struk ulang.
- Tidak menampilkan harga modal.
- Footer profil.
- Error share tidak menggagalkan transaksi.

**Exit:**

- Share PNG ke WhatsApp.
- Share teks.
- Struk ulang sama item/total.
- Transaksi tetap ada jika share gagal.

#### M2-E5 — Riwayat Transaksi

- List transaksi dengan filter tanggal/metode/status.
- Search nomor.
- Detail item, diskon, pembayaran, status.
- Daftar retur terkait.
- Struk ulang.
- Keyset pagination 50.

**Exit:**

- Transaksi muncul setelah checkout.
- Filter tanggal benar.
- Detail akurat.
- Pagination tidak duplikat.

#### M2-E6 — Retur

- Retur dari detail transaksi.
- Pilih item dan qty.
- Qty <= sisa.
- Refund setelah diskon.
- Refund metode asal.
- Stok kembali.
- Status transaksi update.
- Retur berulang.
- Retur penuh menonaktifkan tombol.
- Struk retur.

**Exit:**

- AC-008 retur tunai.
- AC-009 retur non-tunai.
- AC-010 retur penuh.
- AC-011 retur berulang.
- Total refund tepat.
- Stok konsisten.

#### M2-E7 — Test/E2E

- Unit discount allocation.
- Unit refund calculation.
- DB checkout transaction.
- DB return transaction.
- Component cart/payment.
- Maestro cash sale, non-cash, decimal, return.

**Exit:**

- Test DB rollback.
- Double submit test.
- Maestro flows lulus.
- `npm run check` lulus.

#### M2 Exit Gate

- [ ] Grid/search/favorit.
- [ ] Cart qty desimal.
- [ ] Diskon transaksi.
- [ ] Tunai + non-tunai.
- [ ] Checkout atomic.
- [ ] Struk PNG/teks.
- [ ] Riwayat + detail.
- [ ] Retur sebagian/penuh.
- [ ] Stok dan refund konsisten.
- [ ] AC M2 lulus.
- [ ] Checkout p95 <500ms.
- [ ] Demo jual + retur di device.

---

### 6.4 M3 — Finance & Reports

**Durasi:** 2–3 minggu.

**Tujuan:** Pemilik bisa mencatat pengeluaran, tutup buku, melihat 5 laporan, dan dashboard.

**Dependency:** M2.

#### Epics

| ID    | Epic        | PRD Ref               | Deliverable                          | Selesai Jika          |
| ----- | ----------- | --------------------- | ------------------------------------ | --------------------- |
| M3-E1 | Pengeluaran | EXP-001..017          | CRUD + kategori + metode             | Kas terpengaruh benar |
| M3-E2 | Tutup buku  | CLOSE-001..017        | Snapshot + kas fisik + selisih       | Snapshot akurat       |
| M3-E3 | Laporan     | RPT-001..016          | 5 laporan + filter                   | Angka sesuai fixture  |
| M3-E4 | Dashboard   | DASH-001..008         | Ringkasan + stok kritis + top produk | Data hari ini akurat  |
| M3-E5 | Read model  | ARCH 8.11             | Async SQL laporan                    | <2 detik              |
| M3-E6 | Test        | AC-012..017, 025, 026 | Unit + DB + Maestro                  | Gate lulus            |

#### M3-E1 — Pengeluaran

- List/filter.
- Form tanggal, kategori, nominal, metode, catatan.
- Nominal >0.
- Tanggal tidak future.
- Tunai mengurangi kas.
- Non-tunai tidak mengurangi kas tunai.
- Soft delete.
- Edit/hapus setelah tutup buku → stale.
- Kategori default + custom.
- Kategori dipakai tidak bisa dihapus.

**Exit:**

- AC-014 pengeluaran tunai.
- Pengeluaran non-tunai tidak mengubah kas.
- Soft delete hilang dari laporan.
- Kategori dipakai tidak bisa dihapus.

#### M3-E2 — Tutup Buku

- Rekap tanggal.
- Kas awal dari close terakhir.
- Kas seharusnya.
- Input kas fisik.
- Selisih.
- Snapshot.
- Tutup ulang.
- Stale detection.
- Riwayat.
- Share rekap.
- Tidak mengunci transaksi.

**Exit:**

- AC-015 tutup buku.
- AC-016 selisih.
- AC-017 tutup ulang.
- Rumus kas benar.
- Snapshot usang terdeteksi.

#### M3-E3 — Laporan

- Ringkasan.
- Riwayat transaksi.
- Penjualan produk.
- Stok per tanggal.
- Pengeluaran.
- Filter hari ini/7 hari/bulan/custom.
- HPP warning.
- Retur pada tanggal retur.
- Empty state.
- Pagination.
- Tanpa chart/export.

**Exit:**

- AC-012 laba kotor.
- AC-013 HPP kosong.
- AC-025 stok historis.
- AC-026 filter 7 hari.
- Laporan 100k transaksi <2s.
- Angka sesuai fixture.

#### M3-E4 — Dashboard

- Omzet, transaksi, laba kotor, pengeluaran, kas.
- Stok kritis aktif.
- Top 3 produk.
- Quick actions.
- Status tutup buku.
- Checklist.
- Refresh on focus.

**Exit:**

- Angka hari ini benar.
- Stok kritis max 5.
- Top produk net retur.
- Empty state onboarding.

#### M3-E5 — Read Model

- `src/db/read-models/dashboard.ts`.
- `src/db/read-models/reports.ts`.
- `src/db/read-models/stock.ts`.
- Async `db.$client.getAllAsync`.
- Bound parameter.
- `EXPLAIN QUERY PLAN`.
- Index untuk filter.
- DTO datar.

**Exit:**

- Laporan tidak memakai Drizzle sync.
- Query plan memakai index.
- Tidak ada N+1.
- Read model read-only.

#### M3-E6 — Test

- Unit close formula.
- DB expense, close, report.
- Fixture 100k transaksi.
- Maestro expense, close, reports.
- Compare SQL vs domain.

**Exit:**

- Rumus close lulus.
- Report fixtures lulus.
- Maestro lulus.
- `npm run check` lulus.

#### M3 Exit Gate

- [x] Pengeluaran CRUD.
- [x] Tutup buku + selisih.
- [x] Tutup ulang + stale.
- [x] 5 laporan.
- [x] Dashboard.
- [x] HPP warning.
- [x] Laporan <2s (manual 100k: 1,6 dtk).
- [x] AC M3 lulus.
- [x] Demo close + reports di device.

**Bukti M3:**

- 49 suite / 223 test lulus; 1 perf test manual (`RUN_REPORT_PERF=1`).
- `npm run check`, `expo-doctor` 21/21, Android export.
- Maestro 9 flow M3 lulus di emulator Android 16/API 36.
- Release APK 0.4.0 (`versionCode` 4) dicek; dark mode dan font scale 1.3.
- Migration `0004_m3_finance_indexes.sql`, schema version 5, tanpa tabel/kolom baru.

---

### 6.5 M4 — Backup & Reliability

**Durasi:** 2–3 minggu.

**Tujuan:** Data aman, restore teruji, UI konsisten di dark mode, aksesibel, dan cepat di HP 2GB.

**Dependency:** M3.

#### Epics

| ID    | Epic                | PRD Ref                | Deliverable                 | Selesai Jika        |
| ----- | ------------------- | ---------------------- | --------------------------- | ------------------- |
| M4-E1 | Backup manual       | BKP-001..002, 014..016 | File `.ravika` + share      | File valid          |
| M4-E2 | Snapshot otomatis   | BKP-003..005           | 7 snapshot harian           | Retensi benar       |
| M4-E3 | Restore/reset       | BKP-006..012, 017..018 | Restore aman + reset        | Round-trip lulus    |
| M4-E4 | Security hardening  | NFR-021..028           | PIN audit, warning enkripsi | Tidak ada plaintext |
| M4-E5 | Dark mode QA        | NFR-038                | Semua layar dark            | Kontras lulus       |
| M4-E6 | Accessibility       | NFR-029..037           | Label, font scale, touch    | Checklist lulus     |
| M4-E7 | Performance         | NFR-007..014           | 2GB profiling               | Budget lulus        |
| M4-E8 | Receipt/logo polish | POS-024, BKP-015       | Receipt final, logo varian  | Share lulus         |

#### M4-E1 — Backup Manual

- `serializeAsync`.
- Manifest Zod.
- ZIP fflate async.
- Share sheet.
- Hapus temp.
- Update `last_manual_backup_at`.
- Peringatan tidak terenkripsi.

**Exit:**

- File `.ravika` bisa dibagikan.
- Manifest valid.
- Data aktif tidak berubah.
- Backup gagal tidak merusak data.

#### M4-E2 — Snapshot Otomatis

- Lokasi `Paths.document/backups/auto`.
- Retensi 7.
- `last_snapshot_date`, `last_snapshot_at`, `last_write_at`.
- Snapshot sebelum write pertama hari itu.
- Snapshot pre-migration.
- Snapshot pre-restore.

**Exit:**

- 10 hari → 7 snapshot.
- Snapshot lama terhapus.
- Snapshot tidak menghambat checkout >1s.
- Snapshot gagal tidak menghentikan app.

#### M4-E3 — Restore/Reset

- Pilih file.
- Validasi zip entry.
- Manifest.
- Schema newer reject.
- Integrity check.
- Pre-restore snapshot.
- Safe swap + rollback.
- Recovery marker.
- Clear query cache.
- Reset dari pengaturan/lock screen.
- Hapus snapshot saat reset.

**Exit:**

- AC-018 backup.
- AC-019 restore.
- AC-020 file rusak.
- Restore file valid mengembalikan data.
- Restore gagal tidak merusak data.
- App crash saat restore bisa recovery.

#### M4-E4 — Security Hardening

- PIN hash tidak plaintext.
- Cooldown.
- Lock background.
- Warning DB/backup tidak terenkripsi.
- Tidak ada network call.
- Tidak ada permission kamera/lokasi/kontak.
- SQL injection review.
- Zip path traversal review.
- Zip size limit.

**Exit:**

- PIN hash tidak bisa dibaca plaintext.
- Warning tampil.
- Tidak ada permission berlebih.
- Tidak ada raw SQL interpolation.

#### M4-E5 — Dark Mode QA

- Semua layar.
- Semua komponen.
- Logo putih.
- Primary text/link.
- Button primary.
- Badge semantic.
- Shadow.
- Receipt tetap light.
- Screenshot review.

**Exit:**

- Tidak ada teks tidak terbaca.
- Tidak ada komponen putih di dark.
- Kontras lulus.
- Logo benar.

#### M4-E6 — Accessibility

- Touch target 44dp.
- Label ikon.
- Status ikon+teks.
- Font scale 1.3.
- Screen reader.
- Focus ring.
- Error dekat field.
- Reduced motion.

**Exit:**

- Checklist a11y lulus.
- Font scale tidak memotong.
- Semua icon button punya label.

#### M4-E7 — Performance

- Cold start <3s.
- Search <300ms.
- Checkout <500ms.
- Laporan <2s.
- Backup <5s.
- 10k produk/100k transaksi.
- FlashList.
- Index.
- No sync heavy report.

**Exit:**

- Budget lulus di Android 9 2GB.
- Tidak ada jank P0.
- Memory wajar.

#### M4-E8 — Receipt/Logo Polish

- Receipt final.
- Logo varian di header.
- App icon.
- Splash light/dark.
- Share PNG.
- Share text.
- Cleanup temp.

**Exit:**

- Receipt bisa dibagikan.
- Logo tajam.
- Splash tidak flicker.
- App icon tidak terpotong.

#### M4 Exit Gate

- [ ] Backup manual.
- [ ] 7 snapshot.
- [ ] Restore round-trip.
- [ ] Reset.
- [ ] File rusak ditolak.
- [ ] Dark mode semua layar.
- [ ] A11y checklist.
- [ ] Performance 2GB.
- [ ] Logo/splash/app icon.
- [ ] `npm run check` lulus.

---

### 6.6 M5 — QA & Pilot

**Durasi:** 2–3 minggu.

**Tujuan:** Membuktikan MVP dipakai 7 hari tanpa kertas, tanpa data loss, lalu menghasilkan RC.

**Dependency:** M4.

#### Epics

| ID    | Epic            | Deliverable             | Selesai Jika          |
| ----- | --------------- | ----------------------- | --------------------- |
| M5-E1 | Full regression | Semua AC P0             | 30 AC lulus           |
| M5-E2 | Device matrix   | Android 9 2GB, 14, 7    | Semua lulus           |
| M5-E3 | Maestro suite   | Flow kritis             | Semua flow hijau      |
| M5-E4 | Pilot 7 hari    | 1–3 UMKM                | 7 hari berturut-turut |
| M5-E5 | Blocker fix     | Perbaikan blocker/major | Tidak ada blocker     |
| M5-E6 | RC              | v1.0-rc                 | Siap rilis            |

#### M5-E1 — Full Regression

- Semua AC PRD Bagian 12.
- Semua FR P0.
- Light/dark.
- Font scale.
- Offline.
- Force close.
- Backup/restore.
- Receipt share.
- Decimal qty.
- Returns.
- Reports.

**Exit:**

- 30/30 AC lulus.
- Tidak ada bug blocker.
- Bug minor tercatat.

#### M5-E2 — Device Matrix

- Android 9 RAM 2GB.
- Android 14.
- Android 7 smoke.
- Dark mode.
- Font scale 1.3.
- Airplane mode.

**Exit:**

- Semua device lulus.
- Tidak ada crash.
- Performa sesuai budget.

#### M5-E3 — Maestro Suite

- Onboarding.
- Tambah produk.
- Cash sale.
- Non-cash sale.
- Decimal qty.
- Partial return.
- Full return.
- Expense.
- Close.
- PIN.
- Backup share (minimal).

**Exit:**

- Semua flow hijau.
- TestID stabil.
- ClearState berjalan.

#### M5-E4 — Pilot 7 Hari

- Rekrut 1–3 UMKM.
- Install preview APK.
- Training 30 menit.
- Pemilik memakai untuk semua transaksi.
- Daily check-in 10 menit.
- Catat transaksi, close, backup, error.
- Kumpulkan feedback.
- Jangan upload data.
- Backup file tetap milik pemilik.

**Exit:**

- 7 hari berturut-turut.
- >=90% hari tutup buku.
- 0 data loss.
- Backup sukses.
- Tidak ada blocker.
- Pemilik bisa transaksi tanpa bantuan.
- Pilot sign-off.

#### M5-E5 — Blocker Fix

Klasifikasi:

| Level   | Definisi                                                 | Aksi                    |
| ------- | -------------------------------------------------------- | ----------------------- |
| Blocker | Data loss, tidak bisa jual, tidak bisa close, crash loop | Wajib fix sebelum rilis |
| Major   | Alur utama terganggu, workaround sulit                   | Wajib fix sebelum rilis |
| Minor   | Kosmetik, workaround mudah                               | P1                      |
| Request | Fitur baru                                               | P1/P2                   |

**Exit:**

- 0 blocker.
- 0 major.
- Minor tercatat.
- Regression ulang.

#### M5-E6 — RC

- Freeze fitur.
- Version `1.0.0-rc.1`.
- Build RC.
- Uji di device.
- Backup/restore final.
- Release notes draft.

**Exit:**

- RC build stabil.
- Tidak ada perubahan schema setelah RC.
- Sign-off.

#### M5 Exit Gate

- [ ] 30 AC lulus.
- [ ] Device matrix lulus.
- [ ] Maestro lulus.
- [ ] Pilot 7 hari lulus.
- [ ] 0 data loss.
- [ ] >=90% close.
- [ ] 0 blocker/major.
- [ ] RC build stabil.
- [ ] Backup/restore final lulus.
- [ ] Pilot sign-off.

---

### 6.7 M6 — Public Release

**Durasi:** 1 minggu.

**Tujuan:** Merilis v1.0 ke publik dengan aset, build, dan dukungan yang siap.

**Dependency:** M5.

#### Epics

| ID    | Epic             | Deliverable                          | Selesai Jika     |
| ----- | ---------------- | ------------------------------------ | ---------------- |
| M6-E1 | Freeze dan versi | v1.0.0, versionCode                  | Build final      |
| M6-E2 | Store assets     | Icon, screenshot, deskripsi, privacy | Listing siap     |
| M6-E3 | Build dan submit | AAB production                       | Upload sukses    |
| M6-E4 | Release          | Publikasi                            | v1.0 live        |
| M6-E5 | Post-release     | Support, monitoring                  | 2 minggu support |

#### M6-E1 — Freeze dan Versi

- `version: 1.0.0`.
- `android.versionCode`.
- `runtimeVersion`.
- Tag git.
- Changelog.
- Backup schema version.

**Exit:**

- Versi konsisten.
- Tag dibuat.
- Changelog ada.

#### M6-E2 — Store Assets

- App icon.
- Splash.
- Screenshot 4–6.
- Deskripsi singkat/panjang.
- Privacy policy.
- Data safety form.
- Kategori aplikasi.
- Kontak support.

**Exit:**

- Listing lengkap.
- Privacy policy benar.
- Tidak ada klaim berlebihan.

#### M6-E3 — Build dan Submit

- `eas build --profile production`.
- AAB.
- Uji build production.
- Submit ke Play Console.
- Rollout internal/closed.
- Catat build ID.

**Exit:**

- AAB terupload.
- Build production lulus smoke test.
- Rollout siap.

#### M6-E4 — Release

- Publish.
- Catat tanggal.
- Release notes.
- Backup/restore test di build publik.
- Rollback plan.

**Exit:**

- v1.0 live.
- Tidak ada blocker.
- Rollback plan jelas.

#### M6-E5 — Post-Release

- Support 2 minggu.
- Triage harian.
- Hotfix policy.
- Kumpulkan feedback.
- Metrics.
- P1 backlog.

**Exit:**

- Tidak ada data loss.
- Crash-free >=99.5%.
- Feedback tercatat.
- P1 prioritas.

#### M6 Exit Gate

- [ ] v1.0 live.
- [ ] Build production lulus.
- [ ] Store listing lengkap.
- [ ] Privacy policy.
- [ ] Rollback plan.
- [ ] Support channel.
- [ ] Metrics baseline.
- [ ] P1 backlog.

---

## 7. MVP Exit Gate

Mengacu pada PRD 17.3.

MVP dinyatakan siap rilis jika:

1. Seluruh FR P0 implemented.
2. Seluruh AC PRD Bagian 12 lulus.
3. Unit test rumus uang, diskon, retur, HPP, tutup buku lulus.
4. Backup/restore round-trip lulus.
5. Force close saat checkout tidak menghasilkan data korup.
6. Android 9 RAM 2GB dan Android 14 lulus.
7. Lint dan typecheck lulus.
8. Tidak ada crash P0.
9. Struk digital berhasil dibagikan ke WhatsApp.
10. Qty desimal berhasil.
11. Retur sebagian dan penuh berhasil.
12. 5 laporan sesuai fixture.
13. Dark mode P0 lulus.
14. Pilot 7 hari lulus.
15. 0 data loss.
16. 0 blocker/major.

Jika salah satu gagal, v1.0 ditunda.

---

## 8. Pilot Plan

### 8.1 Tujuan

Membuktikan MVP dipakai operasional nyata, bukan hanya demo.

### 8.2 Peserta

- 1–3 UMKM.
- Warung, toko kelontong, atau retail kecil.
- Punya HP Android.
- Transaksi harian cukup untuk menguji stok dan tutup buku.
- Bersedia memakai 7 hari.
- Bersedia memberi feedback harian.

### 8.3 Persiapan

- Preview APK.
- Panduan 1 halaman.
- Training 30 menit.
- Backup awal.
- Catat device dan versi Android.
- Consent penggunaan data untuk evaluasi.
- Tidak upload data ke server.

### 8.4 Ritme Harian

| Waktu          | Aktivitas                          |
| -------------- | ---------------------------------- |
| Pagi           | Cek app, buka kasir, catat kendala |
| Siang          | Check-in 10 menit                  |
| Malam          | Tutup buku, backup, catat selisih  |
| Setelah 7 hari | Wawancara dan sign-off             |

### 8.5 Data yang Dicatat

- Jumlah transaksi/hari.
- Metode pembayaran.
- Waktu checkout.
- Jumlah produk.
- Stok kritis.
- Tutup buku selesai/tidak.
- Selisih kas.
- Backup berhasil/tidak.
- Error/crash.
- Waktu transaksi pertama.
- Feedback pemilik.

### 8.6 Kriteria Lulus

- 7 hari berturut-turut.
- >=90% hari tutup buku.
- 0 data loss.
- Backup manual minimal 1 kali.
- Tidak ada blocker.
- Pemilik bisa transaksi tanpa bantuan.
- Retur minimal 1 kali.
- Laporan dibuka minimal 3 kali.
- Sign-off pemilik.

### 8.7 Klasifikasi Feedback

| Level   | Aksi              |
| ------- | ----------------- |
| Blocker | Fix sebelum rilis |
| Major   | Fix sebelum rilis |
| Minor   | P1                |
| Request | P1/P2             |

### 8.8 Jika Pilot Gagal

- Perpanjang pilot 3–7 hari.
- Fokus pada blocker.
- Jangan rilis.
- Update roadmap.
- Jangan mengorbankan data safety.

---

## 9. Roadmap P1

P1 dimulai setelah v1.0 stabil dan pilot selesai.

### 9.1 P1.1 — Grosir & Kelontong

**Versi:** v1.1.

**Durasi:** 4–6 minggu.

**Tujuan:** Menutup celah purchase, utang, piutang, pelanggan, supplier, dan harga grosir.

#### Epics

| ID      | Epic             | Deliverable                         | Selesai Jika                        |
| ------- | ---------------- | ----------------------------------- | ----------------------------------- |
| P1.1-E1 | Customer         | Master pelanggan + riwayat          | Pelanggan bisa dipilih di POS       |
| P1.1-E2 | Supplier         | Master supplier                     | Supplier bisa dipakai purchase      |
| P1.1-E3 | Purchase         | PO, penerimaan, stok masuk          | Purchase menambah stok              |
| P1.1-E4 | Utang supplier   | Saldo, pembayaran                   | Utang berkurang                     |
| P1.1-E5 | Kasbon pelanggan | Piutang, pembayaran                 | Piutang berkurang                   |
| P1.1-E6 | Harga grosir     | Tier price                          | Harga otomatis sesuai qty/pelanggan |
| P1.1-E7 | Laporan          | Purchase, utang, piutang, pelanggan | Angka konsisten                     |
| P1.1-E8 | Migration/test   | Schema baru + test                  | Tidak merusak P0                    |

#### Exit Gate

- [ ] Purchase → stok masuk → utang.
- [ ] Pembayaran utang.
- [ ] Kasbon → pembayaran.
- [ ] Harga grosir.
- [ ] Riwayat pelanggan.
- [ ] Laporan.
- [ ] Migration dari v1.0.
- [ ] Data P0 tetap aman.

### 9.2 P1.2 — Operasional

**Versi:** v1.2.

**Durasi:** 3–4 minggu.

**Scope:**

- scan barcode kamera,
- printer thermal 58mm,
- stock opname,
- parkir transaksi,
- split payment,
- catatan per item,
- diskon per item.

**Epics:**

| ID      | Epic                | Deliverable                |
| ------- | ------------------- | -------------------------- |
| P1.2-E1 | Barcode             | Scan kamera + search       |
| P1.2-E2 | Printer             | Cetak struk 58mm           |
| P1.2-E3 | Stock opname        | Hitung fisik + selisih     |
| P1.2-E4 | Park sale           | Simpan/lanjutkan transaksi |
| P1.2-E5 | Split payment       | Tunai + non-tunai          |
| P1.2-E6 | Item notes/discount | Catatan/diskon per item    |

**Exit:**

- Barcode scan <2s.
- Printer pairing stabil.
- Stock opname reconciliation.
- Park sale tidak hilang.
- Split payment balance.
- Item discount konsisten retur.

### 9.3 P1.3 — Data & Cloud

**Versi:** v1.3.

**Durasi:** 3–4 minggu.

**Scope:**

- PPN opsional,
- import/export CSV,
- cloud backup,
- foto produk,
- foto nota,
- pengeluaran berulang,
- enkripsi backup.

**Epics:**

| ID      | Epic              | Deliverable          |
| ------- | ----------------- | -------------------- |
| P1.3-E1 | PPN               | Pajak opsional       |
| P1.3-E2 | CSV               | Import/export        |
| P1.3-E3 | Cloud backup      | Backup terenkripsi   |
| P1.3-E4 | Foto              | Produk/nota          |
| P1.3-E5 | Recurring expense | Pengeluaran berulang |
| P1.3-E6 | Encryption        | Backup password/key  |

**Exit:**

- PPN tidak merusak total.
- Import validasi.
- Cloud backup restore.
- Foto tidak membengkakkan DB.
- Recurring tidak dobel.
- Enkripsi backup.

### 9.4 P1 Decision Gate

Setelah P1.3:

- Evaluasi usage.
- Evaluasi support.
- Evaluasi revenue.
- Pilih P2 pertama.
- Jangan mengerjakan semua P2 sekaligus.

---

## 10. Roadmap P2

P2 adalah **could have**. Tidak dikomit sampai P1 stabil dan ada bukti permintaan.

### 10.1 P2 Entry Criteria

- v1.3 stabil.
- Tidak ada blocker data.
- Ada permintaan nyata dari pengguna.
- Schema P1 stabil.
- Tim/solo siap menambah domain baru.
- Ada rencana migrasi.

### 10.2 Kandidat P2

| Modul      | Scope                                                                    |   Estimasi | Catatan                         |
| ---------- | ------------------------------------------------------------------------ | ---------: | ------------------------------- |
| F&B        | Meja, tipe pesanan, modifier, dapur                                      | 6–8 minggu | Paling diminati, schema berbeda |
| Jasa       | Layanan, jadwal, appointment                                             | 4–6 minggu | Tidak butuh stok                |
| Apotek     | Batch, expiry                                                            | 4–6 minggu | Regulasi dan batch              |
| Elektronik | Serial, IMEI, garansi                                                    | 4–6 minggu | Stok per unit                   |
| Scale      | Multi-outlet, transfer stok, roles, loyalty, chart, PDF, 80mm, timbangan | 6–8 minggu | Kompleks, tunda                 |

### 10.3 Urutan Rekomendasi

1. F&B — permintaan pasar besar.
2. Jasa — beda model, tapi tidak mengubah stok.
3. Apotek — butuh batch/expiry.
4. Elektronik — butuh serial/IMEI.
5. Scale — multi-outlet/roles/loyalty.

### 10.4 Aturan P2

- Satu vertikal pada satu waktu.
- Jangan campur F&B dan jasa dalam satu rilis.
- Schema change harus backward-compatible.
- Jangan merusak P0/P1.
- Setiap vertikal punya migration dan test sendiri.
- Setiap vertikal punya gate pilot.

---

## 11. Roadmap P3

P3 adalah platform. Tidak dijadwalkan sampai ada traction dan kesiapan backend/security.

### 11.1 P3 Entry Criteria

- P1/P2 stabil.
- Ada pendapatan berulang.
- Ada tim support.
- Ada backend/security review.
- Ada kebutuhan multi-device nyata.
- Ada kesiapan legal/e-Faktur.

### 11.2 Kandidat P3

- cloud sync,
- QRIS gateway,
- marketplace,
- akuntansi lengkap,
- e-Faktur,
- API publik,
- kiosk,
- franchise,
- AI insight.

### 11.3 Risiko P3

- Sinkronisasi konflik.
- Multi-tenant security.
- Payment compliance.
- Data residency.
- Biaya infrastruktur.
- Dukungan pelanggan.
- Kompleksitas hukum.

P3 bukan pekerjaan MVP. Jangan mulai sebelum gate.

---

## 12. Estimasi dan Buffer

### 12.1 Estimasi MVP

| Milestone               |    Min |    Max |
| ----------------------- | -----: | -----: |
| M0 Foundation           |      1 |      2 |
| M1 Catalog & Inventory  |      2 |      3 |
| M2 POS & Returns        |      3 |      4 |
| M3 Finance & Reports    |      2 |      3 |
| M4 Backup & Reliability |      2 |      3 |
| M5 QA & Pilot           |      2 |      3 |
| M6 Public Release       |      1 |      1 |
| **Total**               | **13** | **19** |

Buffer 15–20%:

```text
15–22 minggu
```

### 12.2 Asumsi Estimasi

- Full-time 30–35 jam/minggu.
- Solo + AI.
- Scope P0 tidak berubah.
- Tidak ada hardware P0.
- Tidak ada blocker dependency.
- Tidak ada pilot recruitment delay.
- Tidak ada redesign besar.

### 12.3 Faktor Pengali

| Kondisi                  | Dampak                        |
| ------------------------ | ----------------------------- |
| Part-time 50%            | 2×                            |
| Belum familiar Expo/RN   | +20–30%                       |
| Drizzle harus pindah RC  | +3–5 hari                     |
| Pilot recruitment lambat | +1–2 minggu                   |
| Bug data/backup          | +1–2 minggu                   |
| Scope P0 bertambah       | Re-estimasi                   |
| Team 2–3 orang           | 20–30% lebih cepat setelah M1 |

### 12.4 Re-estimasi

Wajib re-estimasi:

- setelah M1,
- setelah M4,
- setelah pilot,
- jika blocker >3 hari,
- jika scope berubah.

M1 dan M2 paling sering meleset karena schema dan aturan transaksi. Jika M1 melewati 4 minggu, jangan kurangi P0; kurangi ambisi P1.

### 12.5 Aturan Buffer

- Jangan memotong M5 untuk mengejar tanggal.
- Jangan memotong M4 backup.
- Buffer dipakai untuk bug dan pilot.
- Jika buffer habis, kurangi scope P1, bukan P0.
- P0 tidak boleh dikurangi tanpa persetujuan PRD.

---

## 13. Risiko

| ID    | Risiko                                  | Prob.  | Dampak   | Trigger             | Mitigasi                         |
| ----- | --------------------------------------- | ------ | -------- | ------------------- | -------------------------------- |
| R-001 | Drizzle stable tidak kompatibel Expo 57 | Medium | High     | Install/query gagal | ADR-015 fallback RC              |
| R-002 | Scope creep P0                          | High   | High     | Fitur baru masuk    | P0 freeze, change control        |
| R-003 | Performa 2GB gagal                      | Medium | High     | Jank/laporan lambat | Read model async, index, profile |
| R-004 | Backup/restore data loss                | Low    | Critical | Restore gagal       | Snapshot, safe swap, round-trip  |
| R-005 | Pilot recruitment lambat                | Medium | Medium   | Peserta belum ada   | Mulai rekrut M3                  |
| R-006 | Dark mode QA lolos sebagian             | Medium | Medium   | Kontras rusak       | Checklist, screenshot review     |
| R-007 | Logo varian belum ada                   | High   | Medium   | Dark header rusak   | Selesaikan M0-E7                 |
| R-008 | Play Store review                       | Low    | Medium   | Listing ditolak     | Privacy policy, data safety      |
| R-009 | Pembulatan/retur salah                  | Medium | High     | Selisih uang        | Unit test, fixture               |
| R-010 | Tanggal perangkat salah                 | Low    | Medium   | Laporan aneh        | Tampilkan tanggal, dokumentasi   |
| R-011 | AI code tidak konsisten                 | Medium | Medium   | Banyak pola         | Review, lint, docs, test         |
| R-012 | Hardware P1 gagal                       | Medium | Medium   | Printer/barcode     | Pilot hardware sendiri           |
| R-013 | Cloud P3 kompleks                       | High   | High     | Sync conflict       | Jangan mulai tanpa gate          |
| R-014 | Data loss karena HP rusak               | Medium | Critical | Tanpa backup        | Backup reminder, pilot           |
| R-015 | App size terlalu besar                  | Low    | Medium   | Build besar         | Audit dependency                 |

### 13.1 Risk Review

- Setiap akhir milestone.
- Setiap pilot harian.
- Setiap blocker.
- Setiap perubahan dependency.

---

## 14. Metrik

### 14.1 MVP Metrics

| Metrik                               | Target      |
| ------------------------------------ | ----------- |
| Waktu onboarding → transaksi pertama | <10 menit   |
| 7 hari berturut-turut tanpa kertas   | Lulus       |
| Hari tutup buku selesai              | >=90%       |
| Backup manual 7 hari pertama         | >=50% pilot |
| Data loss                            | 0           |
| Crash-free sessions                  | >=99.5%     |
| Checkout p95                         | <=500ms     |
| Search p95                           | <=300ms     |
| Laporan p95                          | <=2s        |
| Backup p95                           | <=5s        |
| Duplikasi transaksi                  | 0           |
| Transaksi setengah jadi              | 0           |

### 14.2 Milestone Metrics

| Milestone | Metrik                                        |
| --------- | --------------------------------------------- |
| M0        | App boot, DB migrate, CI green, preview build |
| M1        | Produk/stok/onboarding lulus                  |
| M2        | Checkout/retur/struk lulus                    |
| M3        | Close/laporan/dashboard lulus                 |
| M4        | Backup/restore/dark/a11y/perf lulus           |
| M5        | Pilot 7 hari, 0 data loss                     |
| M6        | v1.0 live, crash-free                         |

### 14.3 P1 Metrics

- Purchase → stok → utang lulus.
- Kasbon → pembayaran lulus.
- Harga grosir dipakai.
- Barcode/printer/stock opname stabil.
- CSV/cloud backup/encryption lulus.

### 14.4 Review Cadence

- Harian saat pilot.
- Mingguan saat development.
- Setiap akhir milestone.
- Setiap rilis.

---

## 15. AI Agent Protocol

### 15.1 Sebelum Mulai

1. Baca PRD, ARCHITECTURE, DESIGN_SYSTEM, ROADMAP.
2. Baca milestone aktif.
3. Baca epics dan exit gate.
4. Cek dependency.
5. Cek status repo.
6. Buat rencana eksekusi singkat.
7. Jangan mulai jika dependency belum lulus.

### 15.2 Saat Mengerjakan

1. Satu epic pada satu waktu.
2. Schema/migration dulu jika perlu.
3. Domain pure + test.
4. Repository + service.
5. Hook/query key/invalidasi.
6. Komponen + screen.
7. Route tipis.
8. Test komponen/E2E.
9. Light/dark/a11y.
10. Update docs.

### 15.3 Setelah Epic

1. `npm run lint`.
2. `npm run typecheck`.
3. `npm test`.
4. `npx expo-doctor`.
5. Demo di device.
6. Update status.
7. Catat risiko.
8. Jangan lanjut jika ada blocker.

### 15.4 Setelah Milestone

1. Semua epic done.
2. Exit gate checklist.
3. Demo end-to-end.
4. Rekap metrics.
5. Update roadmap.
6. Minta persetujuan milestone berikutnya.

### 15.5 Aturan Kode

- Feature-first.
- Tidak ada SQL di komponen.
- Tidak ada query key manual.
- Tidak ada hex langsung.
- Tidak ada `any`.
- Tidak ada `console.log`.
- Tidak ada dependency tanpa ADR.
- Tidak ada fitur P1 di P0.

### 15.6 Handoff

Setiap akhir milestone tulis:

```text
Milestone:
Status:
Epic selesai:
Test:
Device:
Yang belum:
Risiko:
Next:
```

---

## 16. Governance

### 16.1 Scope Freeze

- P0 beku setelah M2 dimulai.
- Perubahan P0 harus update PRD.
- Fitur baru masuk P1 backlog.
- Perubahan besar harus ADR.

### 16.2 Change Control

| Perubahan         | Proses                    |
| ----------------- | ------------------------- |
| Bug fix P0        | Langsung, test            |
| UI polish P0      | Jika tidak menambah scope |
| Fitur baru        | P1 backlog                |
| Schema change     | Migration + test          |
| Dependency baru   | ADR                       |
| Design token baru | Update DESIGN_SYSTEM      |
| Perubahan rilis   | Update roadmap            |

### 16.3 Status Tracking

Gunakan tabel:

```text
| Milestone | Status | Mulai | Selesai | Catatan |
```

Status: Planned, In Progress, Blocked, In Review, Done, Deferred.

### 16.4 Definition of Ready

Epic siap dikerjakan jika:

- FR/AC jelas.
- Schema/data jelas.
- UI spec jelas.
- Error code jelas.
- Test plan jelas.
- Dependency selesai.

### 16.5 Definition of Done

Epic selesai jika:

- Implementasi.
- Test.
- Light/dark.
- A11y.
- Performance.
- Docs.
- CI.
- Demo.

### 16.6 Rilis

- v1.0 setelah pilot.
- v1.1 setelah P1.1.
- v1.2 setelah P1.2.
- v1.3 setelah P1.3.
- P2/P3 per gate.
- Tidak ada rilis tanpa backup/restore test.

---

## 17. Checklists

### 17.1 Milestone Start

- [ ] Dokumen dibaca.
- [ ] Dependency lulus.
- [ ] Scope jelas.
- [ ] Exit gate jelas.
- [ ] Test plan.
- [ ] Device siap.
- [ ] Branch/backup.

### 17.2 Epic Ready

- [ ] FR/AC.
- [ ] Schema.
- [ ] UI.
- [ ] Error.
- [ ] Test.
- [ ] Dependency.

### 17.3 Epic Done

- [ ] Implementasi.
- [ ] Unit test.
- [ ] DB test.
- [ ] Component test.
- [ ] Light/dark.
- [ ] A11y.
- [ ] Performance.
- [ ] Docs.
- [ ] CI.
- [ ] Demo.

### 17.4 Milestone Exit

- [ ] Semua epic.
- [ ] Exit gate.
- [ ] `npm run check`.
- [ ] Device.
- [ ] Backup.
- [ ] Docs.
- [ ] Status.
- [ ] Next approval.

### 17.5 Pilot

- [ ] Peserta.
- [ ] APK.
- [ ] Training.
- [ ] Backup awal.
- [ ] Daily check-in.
- [ ] 7 hari.
- [ ] Metrics.
- [ ] Feedback.
- [ ] Sign-off.

### 17.6 Release

- [ ] Freeze.
- [ ] Version.
- [ ] Build.
- [ ] Store.
- [ ] Privacy.
- [ ] Backup/restore.
- [ ] Rollback.
- [ ] Publish.
- [ ] Support.

---

## 18. Appendix

### 18.1 P0 Module Mapping

| PRD Module  | Milestone |
| ----------- | --------- |
| Setup       | M1        |
| Dashboard   | M3        |
| Kasir       | M2        |
| Produk      | M1        |
| Inventaris  | M1        |
| Transaksi   | M2        |
| Retur       | M2        |
| Pengeluaran | M3        |
| Tutup Buku  | M3        |
| Laporan     | M3        |
| Backup      | M4        |

### 18.2 P0 Acceptance Mapping

| Milestone | AC                                             |
| --------- | ---------------------------------------------- |
| M1        | AC-001, AC-002, AC-021, AC-022, AC-027, AC-028 |
| M2        | AC-003..AC-011, AC-023, AC-024, AC-029         |
| M3        | AC-012..AC-017, AC-025, AC-026                 |
| M4        | AC-018..AC-020                                 |
| M5        | AC-001..AC-030                                 |

### 18.3 Epic Template

```text
Epic ID:
Nama:
Milestone:
PRD Ref:
Tujuan:
Deliverable:
Dependency:
Test:
Exit:
Risiko:
Status:
```

### 18.4 Pilot Log Template

```text
Tanggal:
Peserta:
Transaksi:
Metode:
Tutup buku:
Kas fisik:
Selisih:
Backup:
Error:
Catatan:
Aksi:
```

### 18.5 Release Checklist

- [ ] P0 freeze.
- [ ] 30 AC.
- [ ] Device matrix.
- [ ] Backup/restore.
- [ ] Dark mode.
- [ ] A11y.
- [ ] Performance.
- [ ] Store assets.
- [ ] Privacy.
- [ ] Build.
- [ ] Rollback.
- [ ] Publish.
- [ ] Support.

### 18.6 Glossary

| Istilah        | Arti                       |
| -------------- | -------------------------- |
| M0–M6          | Milestone MVP              |
| P0             | Wajib MVP                  |
| P1             | Setelah MVP                |
| P2             | Could have                 |
| P3             | Platform                   |
| Exit gate      | Syarat lulus milestone     |
| Pilot          | Uji 7 hari dengan UMKM     |
| RC             | Release candidate          |
| Blocker        | Bug yang menghalangi rilis |
| Vertical slice | Fitur end-to-end           |
| HPP            | Harga Pokok Penjualan      |

### 18.7 Referensi

- `docs/PRD.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN_SYSTEM.md`
- `assets/logo.png`
- Expo: <https://docs.expo.dev/>
- Drizzle: <https://orm.drizzle.team/>
- Uniwind: <https://docs.uniwind.dev/>
- TanStack Query: <https://tanstack.com/query/latest>
- Maestro: <https://maestro.mobile.dev/>
- EAS: <https://docs.expo.dev/eas/>

---

## Penutup

Roadmap ini bukan janji tanggal. Ini urutan kerja, dependency, dan gate yang harus dilalui.

Aturan terakhir:

1. Selesaikan M0 sebelum fitur.
2. Jangan lompat milestone.
3. Jangan potong backup.
4. Jangan potong pilot.
5. Jangan tambah P1 di P0.
6. Jangan rilis tanpa data safety.
7. Re-estimasi setelah M1, M4, dan pilot.
8. Update dokumen jika scope berubah.

Rilis pertama yang layak adalah rilis yang bisa dipercaya pemilik usaha untuk menutup buku setiap hari.

---
Nama Dokumen: "ARCHITECTURE — RAVIKA POS"
Versi Dokumen: "1.0"
Status: "Approved — siap implementasi MVP"
Tanggal: "3 Desember 2026"
Dokumen Produk: "docs/PRD.md v1.0"
Platform: "Android"
Arsitektur: "Modular monolith, feature-first, offline-first"
Database: "SQLite + Drizzle ORM"
---

# ARCHITECTURE — RAVIKA POS

Dokumen ini adalah sumber kebenaran teknis untuk implementasi RAVIKA POS. Dokumen produk tetap `docs/PRD.md`. Jika ada konflik antara dokumen ini dan PRD, PRD menang untuk perilaku produk; dokumen ini menang untuk keputusan teknis.

| Field            | Nilai                                          |
| ---------------- | ---------------------------------------------- |
| Nama Produk      | RAVIKA POS                                     |
| Versi Arsitektur | 1.0                                            |
| Status           | Approved — siap implementasi MVP               |
| Tanggal          | 3 Desember 2026                                |
| Dokumen Produk   | `docs/PRD.md` v1.0                             |
| Platform         | Android                                        |
| Arsitektur       | Modular monolith, feature-first, offline-first |
| Database         | SQLite + Drizzle ORM                           |
| State            | Zustand + TanStack Query                       |
| UI               | Expo Router + Uniwind + Lucide                 |
| Testing          | Jest + RNTL + better-sqlite3 + Maestro         |

---

## Daftar Isi

| Bagian | Judul                        | Isi                                              |
| ------ | ---------------------------- | ------------------------------------------------ |
| 0      | Cara Membaca Dokumen         | Kata kunci, aturan AI agent, urutan baca         |
| 1      | Tujuan dan Ruang Lingkup     | Tujuan, non-goals, constraint                    |
| 2      | Prinsip Arsitektur           | Aturan dasar yang tidak boleh dilanggar          |
| 3      | Tech Stack                   | Runtime, library, versi, compatibility           |
| 4      | System Context               | Diagram sistem dan aliran runtime                |
| 5      | High-Level Architecture      | Layer, dependency, transaction boundary          |
| 6      | Struktur Folder              | Tree lengkap, struktur feature, naming           |
| 7      | Module Map dan Ownership     | Tanggung jawab fitur dan tabel                   |
| 8      | Database Architecture        | Drizzle, schema, index, migration, query         |
| 9      | Data Access Patterns         | Repository, service, Result, read model          |
| 10     | State dan Data Fetching      | Zustand, TanStack Query, query key, invalidasi   |
| 11     | Domain Layer                 | Money, qty, date, cart, retur, tutup buku        |
| 12     | Validasi dan Form            | Zod, RHF, drizzle-zod, input uang/qty            |
| 13     | Navigation dan Routing       | Route map, provider, guard, modal                |
| 14     | UI System                    | Token, komponen, motion, aksesibilitas           |
| 15     | Error Handling               | Error class, kode error, boundary, logging       |
| 16     | Security dan Privacy         | PIN, enkripsi, permission, threat model          |
| 17     | Backup, Restore, Reset       | Format, manifest, lifecycle, recovery            |
| 18     | Receipt Generation           | Render, capture, share, cleanup                  |
| 19     | Testing Strategy             | Unit, DB integration, component, E2E             |
| 20     | Performance                  | Budget, query rules, UI rules, profiling         |
| 21     | Build, Release, CI           | app config, EAS, update, CI                      |
| 22     | Coding Conventions           | TypeScript, file, import, SQL, React             |
| 23     | Checklists                   | Feature, migration, query, screen, dependency    |
| 24     | ADR Log                      | Keputusan teknis dan konsekuensinya              |
| 25     | Risiko dan Keputusan Ditunda | Risiko aktif dan rencana                         |
| 26     | Appendix                     | Install, config, tipe kunci, glossary, referensi |

---

## 0. Cara Membaca Dokumen Ini

### 0.1 Kata Kunci Normatif

| Kata        | Arti                                                                |
| ----------- | ------------------------------------------------------------------- |
| WAJIB       | Harus diimplementasikan. Tidak boleh dihilangkan.                   |
| TIDAK BOLEH | Dilarang diimplementasikan atau dilarang terjadi.                   |
| SEBAIKNYA   | Direkomendasikan. Boleh disederhanakan jika ada alasan teknis kuat. |
| BOLEH       | Opsional. Tidak memengaruhi kelulusan MVP.                          |

### 0.2 Prioritas

| Prioritas | Arti                                                        |
| --------- | ----------------------------------------------------------- |
| P0        | Wajib untuk MVP.                                            |
| P1        | Setelah MVP. Tidak boleh dikerjakan tanpa persetujuan baru. |
| P2        | Rencana menengah.                                           |
| P3        | Visi jangka panjang.                                        |

### 0.3 Aturan untuk AI Agent

1. Baca `docs/PRD.md` sebelum menulis kode.
2. Implementasikan hanya fitur P0.
3. Ikuti struktur feature di dokumen ini. Jangan membuat folder baru di luar pola yang ada tanpa alasan.
4. Jangan mengakses Drizzle, SQLite, atau SQL dari komponen UI.
5. Jangan menaruh aturan bisnis di route, komponen, atau query SQL laporan.
6. Semua perubahan schema WAJIB lewat `drizzle-kit generate`. Jangan mengubah database manual.
7. Jangan memakai `drizzle-kit push` untuk database aplikasi.
8. Semua operasi tulis multi-tabel WAJIB berada dalam satu transaksi.
9. Semua uang dan qty WAJIB integer. Jangan memakai float.
10. Semua service yang bisa gagal secara bisnis WAJIB mengembalikan `Result`.
11. Jangan menambah dependency tanpa ADR dan persetujuan.
12. Setiap fitur baru WAJIB memiliki test untuk logika non-trivial.
13. Setiap perubahan WAJIB lolos lint, typecheck, dan test.
14. Jangan mengirim data ke jaringan. Fitur P0 sepenuhnya offline.
15. Jika implementasi menyimpang dari dokumen ini, perbarui dokumen dan ADR.

### 0.4 Urutan Baca Cepat

**Untuk AI agent yang akan menulis fitur:**

1. Bagian 0.3.
2. Bagian 5, 6, 7.
3. Bagian 8.10, 8.11, 9.
4. Bagian 10 dan 11.
5. Bagian 12, 13, 14.
6. Bagian 23.
7. Bagian terkait fitur.

**Untuk manusia yang baru bergabung:**

1. Bagian 1–3.
2. Bagian 4–7.
3. Bagian 8–14.
4. Bagian 19–21.
5. Bagian 23–24.

---

## 1. Tujuan dan Ruang Lingkup

### 1.1 Tujuan Arsitektur

| ID         | Tujuan                                                  | Ukuran                                                     |
| ---------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| ARCH-G-001 | Memudahkan penambahan fitur tanpa membongkar fitur lama | Fitur baru berada dalam satu feature folder dan public API |
| ARCH-G-002 | Menjaga integritas uang, stok, dan kas                  | Semua perubahan multi-tabel atomik dan teruji              |
| ARCH-G-003 | Menjaga performa di HP Android murah                    | Budget performa PRD terpenuhi                              |
| ARCH-G-004 | Menjaga aplikasi tetap offline                          | Tidak ada network call untuk fitur inti                    |
| ARCH-G-005 | Memudahkan testing                                      | Domain pure, DB test dengan SQLite nyata                   |
| ARCH-G-006 | Memudahkan diagnosis                                    | Error code stabil, log dev, backup/restore jelas           |
| ARCH-G-007 | Menyiapkan ekspansi P1/P2                               | Module boundary, UUID, snapshot, read model                |

### 1.2 Non-Goals Teknis

Arsitektur ini TIDAK BOLEH mencakup:

- microservice,
- backend API,
- GraphQL,
- cloud sync,
- multi-tenant,
- multi-user,
- multi-outlet,
- web app,
- iOS app,
- Redux,
- Prisma,
- WatermelonDB,
- SQLCipher,
- Sentry atau analytics,
- push notification,
- background sync,
- printer thermal,
- scan barcode kamera,
- payment gateway.

### 1.3 Constraint

| Constraint  | Nilai                                                  |
| ----------- | ------------------------------------------------------ |
| Platform    | Android                                                |
| Minimum OS  | Android 7+                                             |
| Target uji  | Android 9 RAM 2GB, Android 14                          |
| Orientasi   | Portrait                                               |
| Pengguna    | Satu pemilik                                           |
| Perangkat   | Satu perangkat                                         |
| Jaringan    | Tidak dibutuhkan untuk P0                              |
| Database    | SQLite lokal                                           |
| Ukuran data | 10.000 produk, 100.000 transaksi                       |
| Bahasa      | Indonesia                                              |
| Mata uang   | IDR                                                    |
| Zona waktu  | Perangkat                                              |
| Native code | Tidak ada custom native code P0                        |
| Expo Go     | Seluruh dependency runtime P0 harus kompatibel Expo Go |

---

## 2. Prinsip Arsitektur

1. **SQLite adalah sumber kebenaran.** Zustand dan TanStack Query hanya cache/state sementara.
2. **Feature-first.** Satu fitur punya folder sendiri, public API, dan batas tanggung jawab.
3. **Dependency satu arah.** `app → features → db/core/ui`. `core` tidak boleh import feature.
4. **Domain pure.** Rumus uang, qty, diskon, retur, HPP, dan tutup buku tidak boleh import React, Drizzle, atau file system.
5. **Transaksi eksplisit.** Service memiliki batas transaksi. Repository tidak membuka transaksi sendiri.
6. **Uang integer.** Tidak ada float untuk uang. Qty memakai integer milli.
7. **Snapshot transaksi.** Nama produk, SKU, satuan, harga, dan modal disalin ke item transaksi.
8. **Koreksi lewat retur.** Transaksi immutable. Tidak ada edit/hapus transaksi.
9. **Read/write split.** Tulis lewat Drizzle sync; laporan berat lewat async read model.
10. **Tidak ada abstraksi sebelum perlu.** Repository konkret, tanpa interface untuk setiap tabel, tanpa DI container.
11. **Semua yang bisa gagal punya kode.** Error code stabil, pesan pengguna Indonesia.
12. **Backup adalah fitur inti.** Bukan tambahan. Data lokal tanpa backup adalah risiko bisnis.
13. **Dokumen ikut berubah.** Schema, query key, error code, dan ADR diperbarui bersama kode.

---

## 3. Tech Stack

### 3.1 Runtime dan Platform

| Komponen           | Versi          | Catatan                             |
| ------------------ | -------------- | ----------------------------------- |
| Expo SDK           | 57.x           | `npx expo install` untuk paket Expo |
| React Native       | 0.86           | New Architecture                    |
| React              | 19.2.3         | Mengikuti Expo SDK 57               |
| TypeScript         | 6.0.x          | `strict: true`                      |
| Hermes             | Bawaan Expo    | Mesin JS                            |
| Node.js            | 22.13+         | Minimum Expo SDK 57                 |
| Android compileSdk | 36             | Mengikuti Expo SDK 57               |
| Android targetSdk  | 36             | Mengikuti Expo SDK 57               |
| Android minSdk     | 24 / Android 7 | Mengikuti Expo SDK 57               |

### 3.2 Library Produk

| Area              | Library                        | Versi       | Alasan                                      |
| ----------------- | ------------------------------ | ----------- | ------------------------------------------- |
| Routing           | `expo-router`                  | 57.x        | File-based routing, typed routes, deep link |
| Styling           | `uniwind` + `tailwindcss`      | 1.x + 4.x   | Tailwind v4 untuk React Native              |
| Database          | `expo-sqlite`                  | 57.x        | SQLite resmi Expo                           |
| ORM               | `drizzle-orm`                  | `0.45.4`    | Schema type-safe, migration, driver Expo    |
| Migration CLI     | `drizzle-kit`                  | `0.31.11`   | Generate dan cek migrasi                    |
| Schema validation | `drizzle-zod`                  | `0.8.3`     | Schema dasar dari tabel                     |
| Validasi          | `zod`                          | 4.x         | Form, command, manifest backup              |
| Form              | `react-hook-form`              | 7.x         | State form dan error per field              |
| Resolver          | `@hookform/resolvers`          | 7.x         | Zod resolver                                |
| Data fetching     | `@tanstack/react-query`        | 5.x         | Cache, query key, invalidasi, pagination    |
| State UI          | `zustand`                      | 5.x         | Keranjang, sesi PIN, toast                  |
| Tanggal           | `date-fns`                     | 4.x         | Format, rentang tanggal, locale `id`        |
| PIN hash          | `@noble/hashes`                | 2.x         | PBKDF2-SHA256, pure JS                      |
| ZIP backup        | `fflate`                       | 0.8.x       | ZIP pure JS                                 |
| Ikon              | `lucide-react-native`          | Latest      | Ikon SVG konsisten                          |
| SVG               | `react-native-svg`             | Expo SDK 57 | Peer Lucide                                 |
| Bottom sheet      | `@gorhom/bottom-sheet`         | 5.x         | Payment sheet, filter, konfirmasi           |
| List              | `@shopify/flash-list`          | 2.x         | Grid produk dan riwayat                     |
| Animasi           | `react-native-reanimated`      | 4.x         | Animasi native                              |
| Worklet           | `react-native-worklets`        | Expo SDK 57 | Peer Reanimated 4                           |
| Gesture           | `react-native-gesture-handler` | Expo SDK 57 | Gesture sheet                               |
| Receipt image     | `react-native-view-shot`       | Expo SDK 57 | PNG struk                                   |
| File system       | `expo-file-system`             | 57.x        | Backup, restore, temp file                  |
| Sharing           | `expo-sharing`                 | 57.x        | Share struk dan backup                      |
| File picker       | `expo-document-picker`         | 57.x        | Pilih file restore                          |
| Crypto            | `expo-crypto`                  | 57.x        | UUID, salt, random bytes                    |
| Splash            | `expo-splash-screen`           | 57.x        | Tahan splash saat init                      |
| Constants         | `expo-constants`               | 57.x        | Versi aplikasi                              |
| Updates           | `expo-updates`                 | 57.x        | EAS Update manual                           |
| Status bar        | `expo-status-bar`              | 57.x        | Status bar                                  |

### 3.3 Dev Tools

| Tool                                  | Fungsi                       |
| ------------------------------------- | ---------------------------- |
| `jest-expo`                           | Preset Jest untuk Expo       |
| `@testing-library/react-native`       | Test komponen dan hook       |
| `better-sqlite3`                      | SQLite nyata untuk test Node |
| `@types/better-sqlite3`               | Type test DB                 |
| `babel-plugin-inline-import`          | Bundle file `.sql` Drizzle   |
| `eslint` + `eslint-config-expo`       | Lint                         |
| `prettier` + `eslint-config-prettier` | Format                       |
| Maestro CLI                           | E2E Android                  |

### 3.4 Kebijakan Versi

1. Paket Expo WAJIB dipasang dengan `npx expo install`, bukan `npm install` langsung.
2. Paket pure JS boleh dipasang dengan `npm install`.
3. Versi di `package-lock.json` adalah versi yang dipakai. Jangan mengandalkan rentang `^` atau `~`.
4. Setelah perubahan dependency, jalankan `npx expo-doctor` dan `npx expo install --fix`.
5. Jangan mencampur Drizzle stable dan Drizzle RC dalam satu project.
6. Jika `drizzle-orm@0.45.4` tidak kompatibel dengan Expo SDK 57, naikkan seluruh paket Drizzle ke `1.0.0-rc.6` dan buat ADR baru.
7. Reanimated dan Worklets WAJIB memakai versi yang diselesaikan `expo install`.
8. Jangan menambah dependency baru tanpa checklist Bagian 23.5.

### 3.5 Compatibility Notes

- **Drizzle Expo driver bersifat synchronous.** Query Drizzle memakai `prepareSync`/`executeSync`. Jangan memakai Drizzle untuk laporan berat.
- **Hybrid read model wajib.** Laporan dan dashboard memakai `db.$client.getAllAsync()`.
- **Versi Drizzle stable `0.45.4` wajib diverifikasi terhadap Expo SDK 57 sebelum implementasi.** Jika tidak kompatibel, ikuti ADR-015.
- **Uniwind memakai Tailwind 4.** Jangan mencampur NativeWind.
- **Reanimated Babel plugin sudah otomatis** lewat `babel-preset-expo`. Jangan menambah plugin manual.
- **Gorhom Bottom Sheet** tetap terpasang, tetapi `BottomSheetModal` gagal present di Android 16/17. M2 memakai RN `Modal` slide dengan kontrak `Sheet` yang sama. `GestureHandlerRootView` dan `BottomSheetModalProvider` tetap ada.
- **FlashList v2** adalah pengganti FlatList untuk daftar besar.
- **Semua library runtime P0 kompatibel Expo Go.** `better-sqlite3` hanya dev.
- **Tidak ada custom native module** di P0.

---

## 4. System Context

### 4.1 Diagram Sistem

```mermaid
flowchart TB
  Owner[Pemilik UMKM] --> UI[Android UI<br/>Expo Router + Uniwind]

  UI --> Cart[Zustand<br/>cart, session, toast]
  UI --> Query[TanStack Query<br/>cache + query key]

  Query --> Services[Feature services<br/>use cases]
  Services --> Domain[Pure domain<br/>money, qty, diskon, retur, close]
  Services --> Repo[Feature repositories<br/>Drizzle sync]
  Repo --> DB[(SQLite<br/>ravika.db + WAL)]

  Query --> ReadModels[Async read models<br/>db.$client]
  ReadModels --> DB

  Services --> Backup[Backup service]
  Backup --> Files[expo-file-system]
  Files --> Share[Android share sheet]

  UI --> Receipt[Receipt renderer]
  Receipt --> ViewShot[react-native-view-shot]
  ViewShot --> Share

  DB -. backup snapshot .-> Backup
```

Tidak ada backend, API, cloud, atau network call untuk fitur inti.

### 4.2 Runtime Flow

```text
App start
  → SplashScreen.preventAutoHideAsync()
  → DatabaseManager.initialize()
      → open ravika.db
      → PRAGMA WAL + foreign_keys + busy_timeout + synchronous
      → cek migrasi
      → snapshot pre-migration jika ada data
      → migrate()
      → seed kategori pengeluaran
      → buat Drizzle instance
      → jadwalkan snapshot harian
  → QueryClient dibuat
  → cek onboarding
  → cek PIN
  → render tab / onboarding / lock screen
  → SplashScreen.hideAsync()
```

Jika inisialisasi gagal, aplikasi menampilkan `FatalErrorScreen` dengan opsi restore backup atau reset data. Jangan menampilkan stack trace ke pengguna.

### 4.3 Aliran Tulis

```text
Screen
  → useMutation
  → service(deps, input)
      → validasi command (Zod)
      → validasi domain (pure)
      → db.transaction(sync)
          → repository writes
          → inventory stock ledger (jika perlu)
          → markDataChanged()
      → Result<T>
  → unwrap Result untuk TanStack
  → invalidateQueries
  → toast / navigate
```

### 4.4 Aliran Baca

```text
Screen
  → useQuery(queryKey, queryFn)
  → queryFn
      → repository Drizzle sync (data kecil)
      atau read model async (laporan/dashboard)
  → DTO
  → render
```

### 4.5 Aliran Backup

```text
Settings → Backup
  → db.$client.serializeAsync()
  → manifest Zod
  → fflate zip (async)
  → expo-sharing.shareAsync()
  → hapus file temp setelah selesai
```

---

## 5. High-Level Architecture

### 5.1 Layer

| Layer          | Isi                                    | Boleh Import                                  |
| -------------- | -------------------------------------- | --------------------------------------------- |
| Presentation   | `src/app`, screen, component, hook     | Feature public API, `ui`, `core/domain` types |
| Application    | `features/*/services`                  | Domain, repository, `AppDeps`                 |
| Domain         | `features/*/domain`, `src/core/domain` | Hanya TypeScript dan pure library             |
| Infrastructure | `features/*/repositories`, `src/db`    | Drizzle, SQLite, file system                  |
| Shared UI      | `src/ui`                               | React Native, Uniwind, Lucide                 |
| Core           | `src/core`                             | Tidak boleh import feature atau db            |

### 5.2 Dependency Rules

```text
src/app
  → features
  → ui
  → core (tipe/format)
  TIDAK BOLEH → db langsung
  TIDAK BOLEH → drizzle-orm

features/<x>/components
  → feature hooks
  → feature domain types
  → ui
  TIDAK BOLEH → db
  TIDAK BOLEH → repository

features/<x>/hooks
  → feature services
  → feature query keys
  → core/query
  BOLEH → feature types

features/<x>/services
  → feature domain
  → feature repositories
  → core/domain
  → AppDeps

features/<x>/repositories
  → src/db/schema
  → src/db/types
  → drizzle-orm

src/db
  → src/core/domain types
  → drizzle-orm
  TIDAK BOLEH → features

src/core
  TIDAK BOLEH → features
  TIDAK BOLEH → db
  TIDAK BOLEH → React Native UI
```

### 5.3 Batas Transaksi

- Satu service = satu use case.
- Service membuka transaksi untuk operasi yang menyentuh lebih dari satu tabel.
- Repository menerima `AppDatabase` atau `AppTransaction`. Repository tidak membuka transaksi sendiri.
- Jangan pernah `await` di dalam callback `db.transaction`. Driver Drizzle Expo synchronous.
- Operasi async seperti file, share, atau zip dilakukan di luar transaksi.
- Service yang membutuhkan beberapa operasi async harus menyelesaikannya sebelum transaksi dimulai.

### 5.4 Pragmatic Layering

Arsitektur ini **bukan clean architecture penuh**. Service boleh bergantung pada repository konkret. Tidak ada interface repository untuk setiap tabel, tidak ada DI container, dan tidak ada entity class.

Alasannya:

- Satu aplikasi, satu tim kecil.
- Repository konkret lebih mudah dibaca.
- Test memakai SQLite nyata, bukan mock repository.
- Abstraksi tambahan tidak memberi nilai untuk P0.

Jika sebuah repository perlu diganti implementasinya, ekstrak interface saat itu juga. Jangan lebih awal.

---

## 6. Struktur Folder

### 6.1 Root

```text
.
├── app.config.ts                 # konfigurasi Expo
├── eas.json                      # profil build
├── drizzle.config.ts             # konfigurasi Drizzle Kit
├── drizzle/                      # migration SQL + migrations.js
├── babel.config.js               # preset Expo + inline import .sql
├── metro.config.js               # Uniwind + sourceExts sql
├── jest.config.js
├── tsconfig.json
├── package.json
├── package-lock.json
├── .nvmrc                        # 22
├── docs/
│   ├── PRD.md
│   └── ARCHITECTURE.md
├── e2e/
│   └── maestro/
├── tests/
│   ├── db/
│   ├── factories/
│   └── helpers/
└── src/
```

### 6.2 `src`

```text
src/
├── app/                          # Expo Router routes only
│   ├── _layout.tsx               # root providers + guard
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx             # Beranda
│   │   ├── kasir.tsx
│   │   ├── produk.tsx
│   │   ├── laporan.tsx
│   │   └── lainnya.tsx
│   ├── onboarding/
│   ├── kunci.tsx
│   ├── transaksi/
│   ├── pengeluaran/
│   ├── tutup-buku/
│   └── pengaturan/
│
├── features/
│   ├── catalog/
│   ├── sales/
│   ├── inventory/
│   ├── finance/
│   ├── reports/
│   ├── dashboard/
│   └── system/
│
├── db/
│   ├── schema/
│   │   ├── catalog.ts
│   │   ├── sales.ts
│   │   ├── inventory.ts
│   │   ├── finance.ts
│   │   ├── system.ts
│   │   ├── relations.ts
│   │   └── index.ts
│   ├── client.ts
│   ├── database-manager.ts
│   ├── seed.ts
│   ├── types.ts
│   └── read-models/
│       ├── dashboard.ts
│       ├── reports.ts
│       └── stock.ts
│
├── core/
│   ├── domain/
│   │   ├── money.ts
│   │   ├── quantity.ts
│   │   ├── date.ts
│   │   ├── result.ts
│   │   ├── errors.ts
│   │   └── clock.ts
│   ├── query/
│   │   ├── query-client.ts
│   │   ├── query-keys.ts
│   │   └── unwrap-result.ts
│   └── utils/
│       ├── ids.ts
│       ├── logger.ts
│       └── cn.ts
│
├── ui/
│   ├── components/
│   ├── theme/
│   └── formatters.ts
│
├── providers/
│   ├── app-providers.tsx
│   ├── database-provider.tsx
│   ├── toast-provider.tsx
│   └── gesture-provider.tsx
│
└── global.css
```

### 6.3 Struktur Internal Feature

Setiap feature memiliki struktur minimum:

```text
features/sales/
├── components/
├── domain/
├── hooks/
├── repositories/
├── services/
├── screens/
├── types.ts
└── index.ts
```

Aturan:

- `components` hanya presentasi. Tidak ada SQL.
- `domain` pure. Tidak ada React, Drizzle, atau file system.
- `hooks` menghubungkan TanStack Query dan service.
- `repositories` satu-satunya tempat query Drizzle untuk fitur.
- `services` use case dan batas transaksi.
- `screens` layar fitur. Route hanya re-export.
- `index.ts` public API. Hanya ekspor yang boleh dipakai luar feature.
- File internal tidak boleh diimpor dari feature lain secara dalam.

Contoh route:

```tsx
// src/app/(tabs)/kasir.tsx
export { PosScreen as default } from '@/features/sales';
```

### 6.4 Naming Convention

| Jenis      | Pola                       | Contoh                          |
| ---------- | -------------------------- | ------------------------------- |
| Feature    | kebab-case                 | `sales`, `inventory`            |
| Folder     | kebab-case                 | `read-models`, `daily-close`    |
| Komponen   | PascalCase file            | `product-card.tsx`              |
| Hook       | `use-*.ts`                 | `use-products.ts`               |
| Service    | `*.service.ts`             | `checkout.service.ts`           |
| Repository | `*.repository.ts`          | `product.repository.ts`         |
| Schema     | `*.schema.ts`              | `product-form.schema.ts`        |
| Domain     | nama domain                | `cart.ts`, `refund.ts`          |
| Test       | `*.test.ts` / `*.test.tsx` | `refund.test.ts`                |
| DB table   | snake_case plural          | `transaction_items`             |
| DB column  | snake_case                 | `business_date`                 |
| TS key     | camelCase                  | `businessDate`                  |
| Query key  | array konstan              | `['products', 'list', filters]` |
| Error code | SCREAMING_SNAKE            | `RETURN_QTY_EXCEEDED`           |

### 6.5 Public API Feature

`features/<name>/index.ts` hanya mengekspor:

- screen yang dipakai route,
- hook yang boleh dipakai feature lain,
- service yang boleh dipakai feature lain,
- tipe publik.

Tidak mengekspor:

- repository internal,
- komponen internal,
- helper internal,
- schema form internal.

Jika dua feature butuh komponen yang sama, pindahkan ke `src/ui`. Jika butuh query yang sama, pindahkan ke `src/db/read-models`.

---

## 7. Module Map dan Ownership

### 7.1 Feature Map

| Feature     | Tanggung Jawab                 | Contoh Isi                                             |
| ----------- | ------------------------------ | ------------------------------------------------------ |
| `catalog`   | Produk dan kategori            | CRUD produk, kategori, stok minimum, favorit, aktif    |
| `sales`     | Penjualan dan retur            | Kasir, keranjang, checkout, transaksi, retur, struk    |
| `inventory` | Stok dan ledger                | Penyesuaian stok, mutasi, stok kritis, nilai stok      |
| `finance`   | Pengeluaran dan tutup buku     | Expense, kategori expense, snapshot kas                |
| `reports`   | Laporan read-only              | Ringkasan, transaksi, produk, stok, pengeluaran        |
| `dashboard` | Ringkasan beranda              | Omzet hari ini, laba kotor, stok kritis, top produk    |
| `system`    | Setup dan operasional aplikasi | Onboarding, profil, PIN, backup, restore, reset, about |

### 7.2 Table Ownership

| Tabel                  | Owner       | Ditulis Oleh                                     | Dibaca Oleh                   |
| ---------------------- | ----------- | ------------------------------------------------ | ----------------------------- |
| `business_profile`     | `system`    | `system`                                         | `system`, receipt             |
| `app_settings`         | `system`    | `system`, `sales` (mark data changed), `finance` | `system`, providers           |
| `categories`           | `catalog`   | `catalog`                                        | `catalog`, `sales`, reports   |
| `products`             | `catalog`   | `catalog` (master), `inventory` (stock field)    | Semua fitur terkait           |
| `transactions`         | `sales`     | `sales`                                          | `sales`, reports, dashboard   |
| `transaction_items`    | `sales`     | `sales`                                          | `sales`, reports              |
| `returns`              | `sales`     | `sales`                                          | `sales`, reports, dashboard   |
| `return_items`         | `sales`     | `sales`                                          | `sales`, reports              |
| `stock_movements`      | `inventory` | `inventory` (dipanggil `sales`)                  | `inventory`, reports          |
| `expense_categories`   | `finance`   | `finance`                                        | `finance`, reports            |
| `expenses`             | `finance`   | `finance`                                        | `finance`, reports, dashboard |
| `daily_closes`         | `finance`   | `finance`                                        | `finance`, reports, dashboard |
| `__drizzle_migrations` | Drizzle     | Drizzle migrator                                 | `system` (schema version)     |

Aturan:

- Satu tabel punya satu owner logis.
- `sales` TIDAK BOLEH update `products.stock_milli` langsung. Wajib lewat service `inventory`.
- `inventory` boleh update `products.stock_milli` karena stok adalah tanggung jawab ledger.
- `reports` dan `dashboard` read-only. Tidak menulis tabel apa pun.
- `system` backup membaca snapshot database, bukan memanggil service fitur.

### 7.3 Cross-Feature Contract

Satu-satunya dependency service antarfeature di P0:

```text
sales → inventory
```

Kontrak:

```ts
// features/inventory/index.ts
export { applySaleStock, applyReturnStock } from './services/sales-stock.service';
export { adjustStock } from './services/stock.service';
```

`sales` memanggil `applySaleStock(tx, items)` dan `applyReturnStock(tx, items)` di dalam transaksi yang sama. `inventory` menulis `stock_movements` dan mengubah `products.stock_milli`. Kedua fungsi menerima `AppTransaction`, tidak membuka transaksi sendiri, dan tidak memanggil `touchDataChanged`; `sales` memanggil `touchDataChanged` sekali per checkout/retur.

Tidak ada event bus, pub/sub, atau queue. Semua sinkron dalam transaksi.

### 7.4 Allowed Dependency Graph

```text
app
 ├── dashboard ── read models
 ├── reports ──── read models
 ├── sales ────── inventory ── catalog schema
 ├── catalog
 ├── finance
 └── system
```

- `catalog` tidak import feature lain.
- `inventory` hanya import `db` dan `core`.
- `sales` boleh import `inventory` public API.
- `finance` tidak import feature lain.
- `reports` dan `dashboard` hanya import `db/read-models`, `core`, `ui`.
- `system` hanya import `db`, `core`, `ui`.

---

## 8. Database Architecture

### 8.1 Drizzle Schema Organization

Schema dipecah berdasarkan domain, bukan satu file raksasa.

```text
src/db/schema/
├── catalog.ts       # categories, products
├── sales.ts         # transactions, transaction_items, returns, return_items
├── inventory.ts     # stock_movements
├── finance.ts       # expense_categories, expenses, daily_closes
├── system.ts        # business_profile, app_settings
├── relations.ts     # semua relations()
└── index.ts         # re-export semua table + relations
```

`src/db/schema/index.ts`:

```ts
export * from './catalog';
export * from './sales';
export * from './inventory';
export * from './finance';
export * from './system';
export * from './relations';
```

Drizzle config:

```ts
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  driver: 'expo',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  verbose: true,
  strict: true,
});
```

### 8.2 Contoh Schema

```ts
// src/db/schema/catalog.ts
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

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
    categoryId: text('category_id').references(() => categories.id, {
      onDelete: 'restrict',
    }),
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
  ],
);
```

Catatan:

- Nama tabel/kolom eksplisit `snake_case`.
- Key TypeScript `camelCase`.
- Boolean memakai `integer(..., { mode: 'boolean' })`.
- ID berupa teks UUID.
- Uang dan qty `integer`.

### 8.3 Schema Convention

| Aturan        | Detail                                        |
| ------------- | --------------------------------------------- |
| ID            | `text('id').primaryKey()`, UUID v4            |
| Uang          | `integer`, integer rupiah, tanpa sen          |
| Qty           | `integer`, milli (1 = 0,001)                  |
| Boolean       | `integer(..., { mode: 'boolean' })`           |
| Enum          | `text('...', { enum: [...] })` + CHECK        |
| Timestamp     | `text`, ISO 8601 UTC                          |
| Business date | `text`, `YYYY-MM-DD` lokal                    |
| Soft delete   | Hanya `expenses.deleted_at`                   |
| Foreign key   | `references(..., { onDelete: 'restrict' })`   |
| Transaksi     | Tidak boleh dihapus, tidak ada cascade delete |
| Trigger       | Tidak ada trigger P0                          |
| View          | Tidak ada view P0                             |
| Index         | Wajib untuk kolom filter, join, dan urutan    |

Enum yang dipakai:

```text
business_type: retail | warung_kelontong | fnb | jasa | grosir | lainnya
payment_method: cash | qris | transfer
expense_payment_method: cash | non_cash
transaction_status: paid | partially_returned | fully_returned
stock_movement_type: sale | return | adjustment_in | adjustment_out | initial
stock_reference_type: transaction | return | adjustment
discount_type: nominal | percent
```

Field lengkap setiap tabel mengikuti PRD Bagian 13.2. Dokumen ini tidak menduplikasi semua kolom; schema Drizzle WAJIB sama dengan PRD. Jika ada perbedaan, PRD menang dan schema diperbaiki.

### 8.4 Table Map

| Tabel                  | Fungsi                    | Catatan                                |
| ---------------------- | ------------------------- | -------------------------------------- |
| `business_profile`     | Profil usaha singleton    | `id = 1`                               |
| `app_settings`         | Konfigurasi key-value     | PIN, onboarding, backup timestamp      |
| `categories`           | Kategori produk           | Nama unik case-insensitive             |
| `products`             | Master produk SKU tunggal | Stok saat ini, minimum, favorit, aktif |
| `transactions`         | Header transaksi          | Immutable, nomor harian                |
| `transaction_items`    | Snapshot item transaksi   | Nama, SKU, harga, modal, diskon        |
| `returns`              | Header retur              | Terhubung ke transaksi asal            |
| `return_items`         | Detail retur              | Qty, refund, COGS refund               |
| `stock_movements`      | Ledger stok               | Sale, return, adjustment, initial      |
| `expense_categories`   | Kategori pengeluaran      | Seed 4 kategori                        |
| `expenses`             | Pengeluaran               | Soft delete                            |
| `daily_closes`         | Snapshot tutup buku       | Satu baris per tanggal                 |
| `__drizzle_migrations` | Riwayat migrasi           | Dikelola Drizzle                       |

**Deviasi dari PRD:** PRD menyebut tabel `schema_migrations`. Drizzle memakai `__drizzle_migrations`. Anggap `__drizzle_migrations` sebagai implementasi teknis dari kebutuhan itu. Jangan membuat tabel `schema_migrations` duplikat. Schema version untuk backup dihitung dari jumlah migrasi yang sudah diterapkan.

#### `app_settings` Keys

`app_settings.value` disimpan sebagai JSON text. Gunakan wrapper typed, jangan baca key mentah dari UI.

| Key                         | Tipe Nilai                 | Fungsi                   |
| --------------------------- | -------------------------- | ------------------------ |
| `onboarding_completed`      | boolean                    | Guard onboarding         |
| `onboarding_step`           | number                     | Resume wizard            |
| `checklist_dismissed`       | boolean                    | Sembunyikan checklist    |
| `pin_enabled`               | boolean                    | Aktifkan layar kunci     |
| `pin_hash`                  | string base64              | Hash PBKDF2              |
| `pin_salt`                  | string base64              | Salt PBKDF2              |
| `pin_iterations`            | number                     | Iterasi PBKDF2           |
| `pin_algo_version`          | number                     | Versi algoritma PIN      |
| `pin_failed_attempts`       | number                     | Cooldown PIN             |
| `pin_lock_until`            | string ISO / null          | Batas cooldown           |
| `last_manual_backup_at`     | string ISO / null          | Pengingat backup         |
| `last_snapshot_date`        | string `YYYY-MM-DD` / null | Cek snapshot harian      |
| `last_snapshot_at`          | string ISO / null          | Waktu snapshot terakhir  |
| `last_write_at`             | string ISO / null          | Deteksi data berubah     |
| `last_closed_business_date` | string `YYYY-MM-DD` / null | Hint tutup buku terakhir |

Jangan menyimpan PIN plaintext. Jangan menaruh key yang bersifat sementara di `app_settings`.

### 8.5 Relations

```ts
// src/db/schema/relations.ts
import { relations } from 'drizzle-orm';
import { categories, products } from './catalog';
import {
  returnItems,
  returns,
  transactionItems,
  transactions,
} from './sales';
import { stockMovements } from './inventory';
import { expenses, expenseCategories } from './finance';

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  transactionItems: many(transactionItems),
  returnItems: many(returnItems),
  stockMovements: many(stockMovements),
}));

export const transactionsRelations = relations(transactions, ({ many }) => ({
  items: many(transactionItems),
  returns: many(returns),
}));

export const transactionItemsRelations = relations(transactionItems, ({ one, many }) => ({
  transaction: one(transactions, {
    fields: [transactionItems.transactionId],
    references: [transactions.id],
  }),
  product: one(products, {
    fields: [transactionItems.productId],
    references: [products.id],
  }),
  returnItems: many(returnItems),
}));

export const returnsRelations = relations(returns, ({ one, many }) => ({
  transaction: one(transactions, {
    fields: [returns.transactionId],
    references: [transactions.id],
  }),
  items: many(returnItems),
}));

export const returnItemsRelations = relations(returnItems, ({ one }) => ({
  return: one(returns, {
    fields: [returnItems.returnId],
    references: [returns.id],
  }),
  transactionItem: one(transactionItems, {
    fields: [returnItems.transactionItemId],
    references: [transactionItems.id],
  }),
  product: one(products, {
    fields: [returnItems.productId],
    references: [products.id],
  }),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
}));

export const expenseCategoriesRelations = relations(expenseCategories, ({ many }) => ({
  expenses: many(expenses),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  category: one(expenseCategories, {
    fields: [expenses.categoryId],
    references: [expenseCategories.id],
  }),
}));
```

Gunakan `db.query` untuk load relasi sederhana. Gunakan `db.select` untuk proyeksi dan list. Gunakan read model untuk agregasi berat.

### 8.6 Index Wajib

| Tabel                | Index                               | Tujuan                   |
| -------------------- | ----------------------------------- | ------------------------ |
| `products`           | `sku` unik parsial `COLLATE NOCASE` | Cegah SKU duplikat       |
| `products`           | `name`                              | Search dan sort          |
| `products`           | `category_id`                       | Filter kategori          |
| `products`           | `(is_active, is_favorite)`          | Grid kasir               |
| `categories`         | `name` unik `COLLATE NOCASE`        | Cegah kategori duplikat  |
| `expense_categories` | `name` unik `COLLATE NOCASE`        | Cegah kategori duplikat  |
| `transactions`       | `number` unik                       | Cari nomor               |
| `transactions`       | `(business_date, created_at)`       | Riwayat dan laporan      |
| `transactions`       | `(business_date, payment_method)`   | Tutup buku dan arus kas |
| `transactions`       | `payment_method`                    | Rekap kas                |
| `transactions`       | `status`                            | Filter retur             |
| `transaction_items`  | `transaction_id`                    | Detail transaksi         |
| `transaction_items`  | `product_id`                        | Laporan produk           |
| `returns`            | `number` unik                       | Cari retur               |
| `returns`            | `transaction_id`                    | Retur per transaksi      |
| `returns`            | `business_date`                     | Rekap retur              |
| `return_items`       | `return_id`                         | Detail retur             |
| `return_items`       | `transaction_item_id`               | Validasi sisa retur      |
| `return_items`       | `product_id`                        | Laporan produk           |
| `stock_movements`    | `(product_id, created_at)`          | Mutasi produk            |
| `stock_movements`    | `(business_date, type)`             | Laporan stok per tanggal |
| `stock_movements`    | `(business_date, product_id)`       | Delta stok setelah tanggal |
| `expenses`           | `(business_date, category_id)`      | Laporan pengeluaran      |
| `expenses`           | `payment_method`                    | Kas                      |
| `expenses`           | `(business_date, deleted_at)`       | Daftar dan agregat pengeluaran |
| `expenses`           | `(business_date, payment_method, deleted_at)` | Kas tunai/non-tunai |
| `products`           | `created_at`                        | Stok historis            |
| `daily_closes`       | `business_date` unik                | Satu snapshot per hari   |

Index parsial dan case-insensitive yang tidak bisa dimodelkan Drizzle ditambahkan lewat custom migration:

```sql
CREATE UNIQUE INDEX products_sku_unique
ON products (sku COLLATE NOCASE)
WHERE sku IS NOT NULL;

CREATE UNIQUE INDEX categories_name_unique
ON categories (name COLLATE NOCASE);

CREATE UNIQUE INDEX expense_categories_name_unique
ON expense_categories (name COLLATE NOCASE);
```

### 8.7 Constraint Database

Database adalah lapisan pertahanan terakhir. Aturan bisnis tetap divalidasi di service.

| Constraint                               | Contoh                                                              |
| ---------------------------------------- | ------------------------------------------------------------------- |
| Harga tidak negatif                      | `CHECK (sell_price >= 0)`                                           |
| Modal tidak negatif                      | `CHECK (cost_price >= 0)`                                           |
| Stok minimum tidak negatif               | `CHECK (min_stock_milli >= 0)`                                      |
| Qty item positif                         | `CHECK (qty_milli > 0)`                                             |
| Diskon tidak negatif                     | `CHECK (discount_amount >= 0)`                                      |
| Total konsisten                          | `CHECK (total = subtotal - discount_amount)`                        |
| Diskon item tidak melebihi subtotal item | `CHECK (discount_share <= line_subtotal)`                           |
| Retur tidak melebihi qty                 | `CHECK (returned_qty_milli <= qty_milli)`                           |
| Refund tidak melebihi nilai item         | `CHECK (refunded_amount <= line_total)`                             |
| Tunai cukup                              | `CHECK (cash_received IS NULL OR cash_received >= total)`           |
| Kembalian tidak negatif                  | `CHECK (change_amount >= 0)`                                        |
| Mutasi stok konsisten                    | `CHECK (stock_after_milli = stock_before_milli + qty_change_milli)` |
| Selisih kas konsisten                    | `CHECK (difference = actual_cash - expected_cash)`                  |
| Nominal pengeluaran positif              | `CHECK (amount > 0)`                                                |
| Status valid                             | `CHECK (status IN ('paid','partially_returned','fully_returned'))`  |
| Metode bayar valid                       | `CHECK (payment_method IN ('cash','qris','transfer'))`              |

### 8.8 Seed

Seed dijalankan setelah migrasi, idempotent:

- `expense_categories`: Pembelian stok, Operasional, Prive, Lainnya.
- `is_default = true` untuk empat kategori tersebut.
- Tidak ada produk contoh.
- Tidak ada transaksi contoh.
- `business_profile` dibuat saat onboarding.
- `app_settings` default ditulis oleh `system` service.

Gunakan `INSERT ... ON CONFLICT DO NOTHING` atau cek eksplisit. Seed TIDAK BOLEH menimpa perubahan pengguna.

### 8.9 Migrations

#### Workflow

```bash
# setelah mengubah schema
npx drizzle-kit generate

# review SQL di drizzle/
git diff drizzle/

# cek konsistensi migration
npx drizzle-kit check

# jalankan test DB
npm test -- --runInBand
```

Aturan:

1. Jangan mengedit migration yang sudah pernah dirilis.
2. Perubahan schema baru = migration baru.
3. Custom SQL (partial index, CHECK yang tidak bisa dimodelkan) memakai `drizzle-kit generate --custom`.
4. Jangan memakai `drizzle-kit push` untuk database aplikasi.
5. Commit folder `drizzle/` termasuk `migrations.js`.
6. Migrasi WAJIB diuji dari database kosong dan dari versi sebelumnya.
7. Migrasi WAJIB idempotent terhadap kondisi yang sudah diterapkan.
8. Jika migrasi gagal, aplikasi menampilkan fatal screen. Jangan auto-reset.

#### Runtime Migration

```ts
// src/db/database-manager.ts — bentuk konseptual
async function initialize() {
  const client = SQLite.openDatabaseSync('ravika.db', {
    enableChangeListener: false,
  });

  client.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA synchronous = FULL;
  `);

  const db = drizzle(client, { schema });

  const hasExistingData = await hasAppliedMigrations(client);
  if (hasExistingData) {
    await createPreMigrationSnapshot(client);
  }

  await migrate(db, migrations);
  await seedDefaultExpenseCategories(db);

  return db;
}
```

`migrations` berasal dari `drizzle/migrations.js` yang digenerate. Migrasi dijalankan sebelum UI utama dirender.

#### Pre-Migration Snapshot

Jika `__drizzle_migrations` sudah memiliki baris:

1. `serializeAsync()` database.
2. Simpan snapshot ke `Paths.document/backups/auto`.
3. Baru jalankan migrasi.
4. Jika migrasi gagal, pengguna bisa restore snapshot.

### 8.10 Transaction Pattern

Driver Drizzle Expo synchronous. Callback transaksi TIDAK BOLEH `async`.

```ts
// src/core/domain/result.ts
export type Result<T, E extends AppError = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const err = <E extends AppError>(error: E): Result<never, E> => ({
  ok: false,
  error,
});
```

```ts
// pola service
class RollbackError extends Error {
  constructor(readonly error: AppError) {
    super(error.code);
  }
}

export function runInTransaction<T>(
  db: AppDatabase,
  fn: (tx: AppTransaction) => Result<T>,
): Result<T> {
  try {
    const value = db.transaction((tx) => {
      const result = fn(tx);
      if (!result.ok) throw new RollbackError(result.error);
      return result.value;
    });
    return ok(value);
  } catch (error) {
    if (error instanceof RollbackError) return err(error.error);
    if (error instanceof AppError) return err(error);
    throw error;
  }
}
```

Aturan:

- Service memvalidasi input sebelum transaksi.
- Di dalam transaksi, service membaca data yang diperlukan dan menulis.
- Jika aturan bisnis gagal, throw `RollbackError` atau `AppError`.
- Error tak terduga dilempar ke error boundary.
- Jangan memanggil file system, share, atau zip di dalam transaksi.
- Jangan memakai `Promise.all` di dalam transaksi.

### 8.11 Hybrid Read Model

Drizzle Expo driver sync. Untuk laporan berat, gunakan async API `db.$client`.

```ts
// src/db/read-models/reports.ts
export async function getSalesSummary(
  client: SQLiteDatabase,
  from: BusinessDate,
  to: BusinessDate,
): Promise<SalesSummaryRow> {
  const row = await client.getFirstAsync<SalesSummaryRow>(
    `
      SELECT
        COALESCE(SUM(subtotal), 0)        AS gross_sales,
        COALESCE(SUM(discount_amount), 0) AS discount_total,
        COUNT(*)                          AS transaction_count
      FROM transactions
      WHERE business_date BETWEEN ? AND ?
    `,
    [from, to],
  );

  return row ?? {
    gross_sales: 0,
    discount_total: 0,
    transaction_count: 0,
  };
}
```

Aturan read model:

1. Read-only. Tidak menulis.
2. Selalu memakai parameter binding `?`.
3. Tidak boleh interpolasi input pengguna ke SQL.
4. Sort/order hanya dari allowlist.
5. Kembalikan DTO datar, bukan row Drizzle.
6. Jangan memakai `useLiveQuery`.
7. Jangan memanggil read model di dalam render loop.
8. Ukur dengan `EXPLAIN QUERY PLAN` jika query baru.
9. Untuk laporan > 2 detik, pecah query atau tambah index.

M3 memakai tiga read model: `reports.ts` (summary/transaksi/produk/pengeluaran), `stock.ts` (stok per tanggal), dan `dashboard.ts` (ringkasan Beranda). Migration `0004_m3_finance_indexes.sql` menaikkan schema version menjadi 5 dan hanya menambah index. Dashboard boleh bergantung pada `system` untuk profil/bootstrap/checklist read-only; `finance` boleh bergantung pada `system` untuk profil rekap tutup buku.

### 8.12 Query Performance Rules

- Gunakan `LIMIT` pada semua list.
- Produk: 50 per halaman.
- Transaksi: 50 per halaman, keyset pagination.
- Jangan `SELECT *` untuk list. Pilih kolom yang dipakai.
- Search produk memakai `LIKE` dengan escape `%` dan `_`.
- Untuk 10.000 produk, `LIKE '%term%'` masih dapat diterima. Ukur. Jika > 300 ms, pertimbangkan FTS5 di P1.
- Laporan stok per tanggal memakai ledger `stock_movements`, bukan menghitung ulang dari transaksi.
- Jangan menjalankan laporan berat saat checkout.
- Jangan memakai `db.select()` sync untuk agregat 100.000 transaksi.
- Gunakan `db.$client.getAllAsync()` untuk read model berat.
- Gunakan `EXPLAIN QUERY PLAN` untuk query baru.

---

## 9. Data Access Patterns

### 9.1 Repository

Repository adalah fungsi konkret. Tidak ada interface per tabel.

```ts
// src/features/catalog/repositories/product.repository.ts
import { desc, eq } from 'drizzle-orm';
import { products } from '@/db/schema';
import type { AppDatabase, AppTransaction } from '@/db/types';

type Executor = AppDatabase | AppTransaction;

export function findProductById(db: Executor, id: string) {
  return db.select().from(products).where(eq(products.id, id)).get();
}

export function findActiveProducts(db: Executor, limit = 50) {
  return db
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      sellPrice: products.sellPrice,
      unit: products.unit,
      trackStock: products.trackStock,
      stockMilli: products.stockMilli,
    })
    .from(products)
    .where(eq(products.isActive, true))
    .orderBy(desc(products.isFavorite), products.name)
    .limit(limit)
    .all();
}
```

Aturan repository:

- Tidak ada aturan bisnis.
- Tidak membuka transaksi.
- Menerima `db` atau `tx`.
- Memilih kolom minimal.
- Mengembalikan row/DTO, bukan entity class.
- Query dinamis memakai Drizzle `and/or` atau `sql` dengan parameter.
- Untuk raw SQL, gunakan `db.$client` dan binding.
- Petakan constraint SQLite yang dikenal (mis. `UNIQUE`) ke `ConflictError`. Error SQLite lain yang tidak dikenal dibungkus `DatabaseError`.

### 9.2 Service

Service adalah use case. Service adalah satu-satunya tempat aturan bisnis dan transaksi.

```ts
// src/features/sales/services/checkout.service.ts
export type CheckoutInput = {
  items: CartLine[];
  discount: Discount | null;
  payment: PaymentInput;
};

export function checkout(
  deps: AppDeps,
  input: CheckoutInput,
): Result<CheckoutResult> {
  const parsed = checkoutCommandSchema.safeParse(input);
  if (!parsed.success) {
    return err(new ValidationError(parsed.error));
  }

  const draft = buildTransactionDraft(deps.clock.now(), parsed.data);
  if (!draft.ok) return draft;

  return runInTransaction(deps.db, (tx) => {
    // 1. validasi produk aktif
    // 2. insert transaction
    // 3. insert transaction_items
    // 4. inventory.applySaleStock(tx, items)
    // 5. markDataChanged(tx)
    // 6. return receipt
  });
}
```

Service rules:

- Menerima `AppDeps`.
- Memvalidasi command dengan Zod.
- Menjalankan pure domain.
- Membuka transaksi.
- Mengembalikan `Result`.
- Tidak menyentuh React state.
- Tidak memanggil `router`.
- Tidak memanggil `Share`.
- Tidak memanggil file system, kecuali service backup.

### 9.3 AppDeps

```ts
// src/db/types.ts
export type AppDeps = {
  db: AppDatabase;
  clock: Clock;
  ids: IdGenerator;
  randomBytes: (length: number) => Uint8Array;
};
```

- Aplikasi membangun `AppDeps` dari `DatabaseProvider` + `systemClock` + `cryptoIdGenerator`.
- Test membangun `AppDeps` dari `better-sqlite3` + fixed clock + deterministic IDs.
- Service tidak boleh mengimpor singleton database langsung.
- Service tidak boleh memanggil `new Date()` langsung. Gunakan `deps.clock.now()`.
- Service tidak boleh memanggil `randomUUID()` langsung. Gunakan `deps.ids.newId()`.
- Salt/byte acak memakai `deps.randomBytes(length)` agar domain tetap bisa diuji.

### 9.4 Repository vs Read Model

| Kebutuhan               | Pakai                                      |
| ----------------------- | ------------------------------------------ |
| CRUD produk             | Repository Drizzle sync                    |
| Detail transaksi + item | Repository Drizzle sync                    |
| Mutasi stok             | Repository Drizzle sync di dalam transaksi |
| Dashboard hari ini      | Read model async                           |
| Laporan 5 inti          | Read model async                           |
| Stok per tanggal        | Read model async dari ledger               |
| Cek migrasi             | `db.$client` async                         |
| Backup                  | `db.$client.serializeAsync`                |

### 9.5 Tidak Ada Repository Interface

Jangan membuat:

```ts
interface ProductRepository { ... }
class DrizzleProductRepository implements ProductRepository { ... }
```

Itu tidak memberi nilai untuk P0. Test memakai SQLite nyata dengan schema yang sama. Jika nanti butuh mock, buat saat itu juga.

### 9.6 Testability

Karena repository menerima `db`/`tx`, test dapat memakai:

- `better-sqlite3` + `drizzle-orm/better-sqlite3`
- migration SQL yang sama
- `AppDeps` dengan fixed clock dan deterministic ID

Tidak perlu mock Drizzle.

---

## 10. State dan Data Fetching

### 10.1 Zustand

Zustand hanya untuk state sementara yang tidak perlu persist ke database.

#### `useCartStore`

```ts
type CartLine = {
  productId: string;
  name: string;
  sku: string | null;
  unit: string;
  unitPrice: Rupiah;
  qtyMilli: QtyMilli;
  trackStock: boolean;
  stockAtAddMilli: number;
};

type CartState = {
  lines: CartLine[];
  discount: Discount | null;
  addLine: (line: CartLine) => void;
  setQty: (productId: string, qtyMilli: QtyMilli) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  setDiscount: (discount: Discount | null) => void;
};
```

Aturan:

- Keranjang menyimpan snapshot harga saat produk ditambahkan.
- Total TIDAK disimpan. Hitung dengan pure function.
- Keranjang tidak menyimpan harga modal.
- Keranjang tidak menyimpan objek Drizzle.
- Keranjang hilang saat aplikasi di-force close. Ini sesuai PRD; persistensi keranjang P1.
- Setelah checkout sukses, panggil `clear()`.
- Jangan menaruh query data di Zustand.

#### `useSessionStore`

- `isLocked`
- `pinEnabled`
- `backgroundedAt`
- `lock()`, `unlock()`
- Tidak menyimpan PIN atau hash.

#### `useUiStore`

- Toast queue.
- Global modal state jika perlu.
- Jangan menyimpan data bisnis.

### 10.2 TanStack Query Client

```ts
// src/core/query/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      networkMode: 'always',
      retry: false,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
    mutations: {
      networkMode: 'always',
      retry: false,
    },
  },
});
```

Alasan:

- `networkMode: 'always'` wajib karena aplikasi offline. Jangan biarkan TanStack menahan query karena status jaringan.
- `retry: false` untuk error database lokal; retry tidak menyembuhkan data rusak.
- `refetchOnWindowFocus: false` karena data hanya berubah dari aplikasi sendiri. Invalidasi eksplisit lebih tepat.
- `staleTime: 30_000` cukup untuk layar lokal.
- `gcTime: 5 menit` membatasi memori.

### 10.3 Query Key Catalog

Semua query key ada di `src/core/query/query-keys.ts` agar invalidasi konsisten.

```ts
export const queryKeys = {
  dashboard: (date: BusinessDate) => ['dashboard', date] as const,

  products: {
    all: ['products'] as const,
    list: (filters: ProductFilters) => ['products', 'list', filters] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },

  pos: {
    products: (filters: PosProductFilters) => ['pos', 'products', filters] as const,
    categories: ['pos', 'categories'] as const,
  },

  categories: {
    all: ['categories'] as const,
  },

  transactions: {
    all: ['transactions'] as const,
    list: (filters: TransactionFilters) => ['transactions', 'list', filters] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },

  returns: {
    byTransaction: (transactionId: string) =>
      ['returns', 'transaction', transactionId] as const,
    detail: (id: string) => ['returns', 'detail', id] as const,
  },

  receipts: {
    profile: ['receipts', 'profile'] as const,
  },

  stock: {
    product: (id: string) => ['stock', 'product', id] as const,
    summary: ['stock', 'summary'] as const,
    critical: (limit = 5) => ['stock', 'critical', limit] as const,
    movements: (productId: string) => ['stock', 'movements', productId] as const,
  },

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
    products: (range: DateRange) => ['reports', 'products', range] as const,
    stock: (date: BusinessDate) => ['reports', 'stock', date] as const,
    expenses: (range: DateRange) => ['reports', 'expenses', range] as const,
    transactions: (filters: TransactionFilters) =>
      ['reports', 'transactions', filters] as const,
  },

  settings: {
    profile: ['settings', 'profile'] as const,
    app: ['settings', 'app'] as const,
    backup: ['settings', 'backup'] as const,
  },
} as const;
```

Aturan:

- `DateRange` didefinisikan sebagai `{ from: BusinessDate; to: BusinessDate }`, bukan objek `Date`.
- Query key hanya berisi nilai serializable: string, number, boolean, array, object datar.
- Jangan memakai `Date`, fungsi, class, atau objek Drizzle di query key.
- Filter harus dinormalisasi sebelum masuk key.
- Gunakan `as const` agar type stabil.

### 10.4 Invalidation Matrix

| Mutasi                 | Invalidasi                                                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Produk dibuat          | `products.all`, `pos.products`, `pos.categories`, `reports.stock`, `dashboard`                                                                       |
| Produk diubah          | `products.detail`, `products.list`, `pos.products`, `categories`, `reports.stock`, `dashboard`                                                       |
| Produk dinonaktifkan   | `products.all`, `pos.products`, `pos.categories`, `dashboard`, `reports.stock`                                                                       |
| Kategori dibuat/diubah | `categories.all`, `pos.products`, `pos.categories`, `products.all`                                                                                   |
| Kategori pengeluaran dibuat/diubah/dihapus | `expenses.categories`, `expenses.all`, `reports.all`, `dashboard`                                                                         |
| Kategori dihapus       | `categories.all`, `pos.products`, `pos.categories`, `products.all`                                                                                   |
| Checkout               | `products.all`, `pos.products`, `stock.summary`, `stock.critical`, `stock.product`, `stock.movements`, `transactions.all`, `dashboard`, `reports.all`, `daily-close` |
| Retur                  | `transactions.detail`, `transactions.all`, `returns.byTransaction`, `returns.detail`, `products.all`, `pos.products`, `stock.summary`, `stock.critical`, `stock.product`, `stock.movements`, `dashboard`, `reports.all`, `daily-close` |
| Penyesuaian stok       | `products.detail`, `products.list`, `pos.products`, `stock.movements`, `dashboard`, `reports.stock`                                  |
| Pengeluaran dibuat     | `expenses.all`, `expenses.categories`, `daily-close`, `dashboard`, `reports.all`                                                                      |
| Pengeluaran diubah     | `expenses.all`, `expenses.categories`, `daily-close`, `dashboard`, `reports.all`                                                                      |
| Pengeluaran dihapus    | `expenses.all`, `expenses.categories`, `daily-close`, `dashboard`, `reports.all`                                                                      |
| Tutup buku disimpan    | `daily-close`, `dashboard`, `reports.all`                                                                                                            |
| Profil usaha diubah    | `settings.profile`, `receipts.profile`                                                                                                               |
| PIN diubah             | `settings.app`                                                                                                                                       |
| Backup manual selesai  | `settings.backup`                                                                                                                                    |
| Restore selesai        | `queryClient.clear()`                                                                                                                                |
| Reset data             | `queryClient.clear()`                                                                                                                                |
| Onboarding selesai     | `settings.profile`, `settings.app`, `dashboard`                                                                                                      |

Gunakan `queryClient.invalidateQueries({ queryKey })`. Jangan menyebut key secara manual di komponen.

### 10.5 Pagination

- Produk: `useInfiniteQuery`, limit 50.
- Transaksi: `useInfiniteQuery`, keyset pagination berdasarkan `(created_at, id)`.
- Stok kritis: `useQuery`, limit 5/50.
- Laporan: `useQuery`, tanpa pagination.
- Pengeluaran: `useInfiniteQuery` atau page state, limit 50.

Keyset transaksi:

```sql
WHERE (created_at < ? OR (created_at = ? AND id < ?))
ORDER BY created_at DESC, id DESC
LIMIT 50
```

Offset pagination hanya untuk data kecil atau filter yang tidak punya cursor stabil.

### 10.6 App Lifecycle

- `AppState` listener mencatat waktu background.
- Saat aktif, jika PIN aktif dan background >= 5 menit, panggil `lock()`.
- TanStack Query tidak perlu refetch otomatis saat foreground; invalidasi eksplisit setelah mutasi.
- Saat restore/reset, `queryClient.clear()` dan reset Zustand.
- Saat DB reopen, naikkan `dbEpoch` di provider. Hook yang bergantung pada `db` akan memakai instance baru.

### 10.7 Result Adapter untuk TanStack

```ts
// src/core/query/unwrap-result.ts
export async function unwrapResult<T>(
  fn: () => Result<T> | Promise<Result<T>>,
): Promise<T> {
  const result = await fn();
  if (!result.ok) throw result.error;
  return result.value;
}
```

- Query function memakai `unwrapResult` agar TanStack menerima `onError`.
- Mutation function memakai `unwrapResult`; `onError` memetakan `ValidationError.details` ke field form.
- Jangan memanggil service tulis langsung dari komponen. Gunakan `useMutation`.
- Jangan membuang error code.

---

## 11. Domain Layer

Domain adalah kumpulan fungsi murni. Tidak ada React, Drizzle, file system, atau I/O.

### 11.1 Branded Types

```ts
// src/core/domain/money.ts
declare const rupiahBrand: unique symbol;
export type Rupiah = number & { readonly [rupiahBrand]: true };

export function asRupiah(value: number): Rupiah {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvariantError('Rupiah harus integer >= 0');
  }
  return value as Rupiah;
}
```

```ts
// src/core/domain/quantity.ts
declare const qtyMilliBrand: unique symbol;
export type QtyMilli = number & { readonly [qtyMilliBrand]: true };

export function asQtyMilli(value: number): QtyMilli {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvariantError('Qty milli harus integer >= 0');
  }
  return value as QtyMilli;
}
```

```ts
// src/core/domain/date.ts
declare const businessDateBrand: unique symbol;
export type BusinessDate = string & { readonly [businessDateBrand]: true };
```

Aturan:

- Branded type hanya dibuat setelah validasi.
- Jangan cast `as Rupiah` langsung di UI.
- Drizzle mengembalikan `number`/`string`; repository wajib memetakan ke branded type.
- Test memakai constructor yang sama.

### 11.2 Money

`src/core/domain/money.ts`:

- `asRupiah`
- `sumRupiah`
- `roundHalfUp`
- `percentOf`
- `formatIDR`
- `parseIDRInput`

Aturan:

- Uang integer rupiah.
- Diskon persen memakai `roundHalfUp`.
- Tidak ada operasi float yang disimpan.
- Format tampilan memakai `Intl.NumberFormat('id-ID')`.
- Jangan memakai `toFixed` untuk uang.

### 11.3 Quantity

`src/core/domain/quantity.ts`:

- `asQtyMilli`
- `parseQtyInput`
- `formatQty`
- `multiplyMoneyByQty`
- `divideQty`

Aturan:

- Qty milli.
- Input menerima koma dan titik.
- Maksimal 3 desimal.
- `multiplyMoneyByQty(price, qty)` = `roundHalfUp(price * qty / 1000)`.
- Qty negatif hanya untuk mutasi stok keluar, bukan input jual.

### 11.4 Date

`src/core/domain/date.ts`:

- `nowBusinessDate(clock)`
- `formatBusinessDate`
- `isValidBusinessDate`
- `startOfMonth`
- `endOfMonth`
- `lastNDays`
- `formatDateID`
- `formatDateTimeID`

Memakai `date-fns` v4 dan locale `id`.

Aturan:

- `business_date` selalu `YYYY-MM-DD` lokal.
- Jangan memakai UTC date untuk business date.
- Format tampilan `dd MMM yyyy`.
- Format waktu `HH:mm`.
- Test berjalan dengan `TZ=Asia/Jakarta` agar deterministik.

### 11.5 Cart dan Checkout

`features/sales/domain/cart.ts`:

```ts
type CartCalculation = {
  subtotal: Rupiah;
  discountAmount: Rupiah;
  total: Rupiah;
  itemShares: Map<string, Rupiah>;
  costTotal: Rupiah;
};
```

Fungsi:

- `calculateSubtotal(lines)`
- `calculateDiscount(subtotal, discount)`
- `allocateDiscount(lines, discountAmount)`
- `calculateCart(lines, discount)`
- `validatePayment(total, payment)`
- `buildTransactionDraft(now, input)`

Aturan:

- Diskon hanya level transaksi.
- Diskon tidak boleh melebihi subtotal.
- Alokasi diskon deterministik sesuai PRD BR-009.
- Harga modal TIDAK berasal dari cart; service mengambil harga modal produk saat checkout.
- Harga jual berasal dari snapshot cart.
- Kembalian dihitung dari total setelah diskon.
- Total 0 diperbolehkan jika diskon 100% atau produk gratis.

### 11.6 Retur

`features/sales/domain/return.ts`:

- `remainingReturnableQty(item)`
- `remainingRefundableAmount(item)`
- `calculateReturnRefund(item, qtyMilli)`
- `calculateReturnCost(item, qtyMilli)`
- `isFullyReturned(transactionItems)`

Aturan:

- Refund memakai `line_total` setelah diskon.
- Qty retur tidak boleh melebihi sisa.
- Refund item terakhir menghabiskan sisa refundable secara tepat.
- COGS refund dihitung proporsional.
- Retur dihitung pada tanggal retur.

### 11.7 Tutup Buku

`features/finance/domain/daily-close.ts`:

- `calculateExpectedCash(input)`
- `calculateDifference(actual, expected)`
- `isCloseStale(close, latestMutationAt)`

Rumus:

```text
expected_cash = opening_cash + cash_sales - cash_expenses - cash_refunds
difference = actual_cash - expected_cash
```

Aturan:

- Penjualan non-tunai tidak masuk kas fisik.
- Refund non-tunai tidak masuk kas fisik.
- Pengeluaran non-tunai tidak masuk kas fisik.
- Kas awal dari snapshot sebelumnya, dapat diedit.
- Tutup buku tidak mengunci transaksi.
- Snapshot usang jika ada mutasi setelah `closed_at`.

### 11.8 Report Formulas

Rumus laporan mengikuti PRD Bagian 10.11. Jangan menduplikasi rumus di SQL dan TypeScript tanpa test pembanding.

Aturan:

- Laporan ringkasan memakai SQL read model.
- Test fixture kecil membandingkan hasil SQL dengan fungsi domain.
- HPP memakai snapshot `line_cost` dan `cost_refund`.
- Retur mengurangi periode tanggal retur.
- HPP kosong memunculkan peringatan.
- Jangan membulatkan di SQL dengan float. Semua nilai sudah integer.

### 11.9 Pure Function Rules

- Input dan output typed.
- Tidak mengakses `Date.now()`; terima `now`.
- Tidak mengakses `Math.random()`; terima ID.
- Tidak menyentuh database.
- Tidak menyentuh React state.
- Tidak memakai `console.log`.
- Semua cabang penting punya test.

---

## 12. Validasi dan Form

### 12.1 Lapisan Validasi

| Lapisan         | Alat                  | Tujuan                                |
| --------------- | --------------------- | ------------------------------------- |
| Form            | Zod + React Hook Form | Error per field, UX                   |
| Service command | Zod                   | Pertahanan terhadap input tidak valid |
| Domain          | Pure function         | Aturan bisnis                         |
| Database        | CHECK, UNIQUE, FK     | Pertahanan terakhir                   |

Validasi UI bukan satu-satunya validasi. Service WAJIB memvalidasi ulang.

### 12.2 drizzle-zod

```ts
// src/features/catalog/schemas/product.schema.ts
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';
import { products } from '@/db/schema';

const productBaseSchema = createInsertSchema(products, {
  name: (schema) => schema.min(1).max(100),
  sku: (schema) => schema.max(50).nullable(),
  unit: (schema) => schema.min(1).max(20),
  sellPrice: (schema) => schema.int().nonnegative(),
  costPrice: (schema) => schema.int().nonnegative(),
  minStockMilli: (schema) => schema.int().nonnegative(),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const productFormSchema = productBaseSchema.extend({
  // field form yang bukan kolom DB
});
```

Aturan:

- `drizzle-zod` hanya untuk schema dasar.
- Form schema boleh extend/omit/refine.
- Jangan memakai schema DB langsung untuk form jika ada field UI-only.
- ID dan timestamp tidak boleh diedit dari form.
- Schema service adalah schema command, bukan schema form.
- Pesan error Indonesia dipetakan di UI, bukan di SQL.

### 12.3 React Hook Form

```ts
const form = useForm<ProductFormValues>({
  resolver: zodResolver(productFormSchema),
  defaultValues,
});
```

Aturan:

- Satu form = satu schema.
- Gunakan `Controller` untuk `CurrencyInput` dan `QuantityInput`.
- Jangan menyimpan uang sebagai string di state domain; konversi di submit.
- Tampilkan error inline.
- Tombol submit disabled saat submitting.
- Jangan reset form sebelum mutation sukses.
- Konfirmasi jika meninggalkan form kotor.

### 12.4 Currency Input

- Tampilan memakai pemisah ribuan.
- State form boleh string.
- Saat submit, parse ke integer rupiah.
- Tidak menerima desimal.
- Tidak menerima nilai negatif.
- Nilai kosong = tidak valid untuk field wajib.
- Nilai 0 valid untuk produk gratis.

### 12.5 Quantity Input

- State form boleh string.
- Menerima koma dan titik.
- Maksimal 3 desimal.
- Saat submit, parse ke `QtyMilli`.
- Tampilkan satuan di samping input.
- Qty 0 tidak valid untuk transaksi.
- Qty negatif tidak valid untuk penjualan.

### 12.6 Error Mapping

- `ValidationError` membawa `details` per field.
- Form memetakan `details` ke `setError`.
- Error global memakai toast.
- Jangan menampilkan pesan SQL mentah.
- Jangan menampilkan stack trace.

---

## 13. Navigation dan Routing

### 13.1 Route Map

| Route                              | Screen               | Feature     |
| ---------------------------------- | -------------------- | ----------- |
| `/`                                | Beranda              | `dashboard` |
| `/kasir`                           | Kasir                | `sales`     |
| `/produk`                          | Daftar produk        | `catalog`   |
| `/produk/baru`                     | Form produk          | `catalog`   |
| `/produk/[id]`                     | Form edit produk     | `catalog`   |
| `/produk/kategori`                 | Kategori             | `catalog`   |
| `/produk/[id]/stok`                | Penyesuaian stok     | `inventory` |
| `/produk/[id]/mutasi`              | Mutasi stok          | `inventory` |
| `/laporan`                         | Hub laporan          | `reports`   |
| `/laporan/ringkasan`               | Ringkasan            | `reports`   |
| `/laporan/transaksi`               | Riwayat transaksi    | `reports`   |
| `/laporan/produk`                  | Penjualan produk     | `reports`   |
| `/laporan/stok`                    | Laporan stok         | `reports`   |
| `/laporan/pengeluaran`             | Laporan pengeluaran  | `reports`   |
| `/transaksi`                       | Riwayat transaksi    | `sales`     |
| `/transaksi/[id]`                  | Detail transaksi     | `sales`     |
| `/transaksi/[id]/retur`            | Retur                | `sales`     |
| `/kasir/struk/[id]`                | Struk penjualan      | `sales`     |
| `/retur/[id]/struk`                | Struk retur          | `sales`     |
| `/pengeluaran`                     | Daftar pengeluaran   | `finance`   |
| `/pengeluaran/baru`                | Form pengeluaran     | `finance`   |
| `/pengeluaran/[id]`                | Edit pengeluaran     | `finance`   |
| `/tutup-buku`                      | Tutup buku           | `finance`   |
| `/tutup-buku/riwayat`              | Riwayat tutup buku   | `finance`   |
| `/tutup-buku/ringkasan/[date]`     | Rekap tutup buku     | `finance`   |
| `/pengaturan`                      | Pengaturan           | `system`    |
| `/pengaturan/profil`               | Profil usaha         | `system`    |
| `/pengaturan/pin`                  | PIN                  | `system`    |
| `/pengaturan/kategori-pengeluaran` | Kategori pengeluaran | `finance`   |
| `/pengaturan/backup`               | Backup/restore       | `system`    |
| `/pengaturan/tentang`              | Tentang              | `system`    |
| `/onboarding`                      | Onboarding           | `system`    |
| `/kunci`                           | Layar PIN            | `system`    |

### 13.2 Root Layout

```tsx
// src/app/_layout.tsx — bentuk konseptual
import '../global.css';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <QueryClientProvider client={queryClient}>
            <DatabaseProvider>
              <ToastProvider>
                <RootNavigator />
              </ToastProvider>
            </DatabaseProvider>
          </QueryClientProvider>
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

`RootNavigator` menangani:

- splash/loading saat database init,
- redirect ke onboarding jika belum selesai,
- layar kunci jika PIN aktif,
- tab utama jika siap,
- fatal error screen jika init gagal.

### 13.3 Guards

1. DB belum siap → loading screen.
2. DB init gagal → fatal screen.
3. Onboarding belum selesai → `/onboarding`.
4. PIN aktif dan terkunci → `/kunci`.
5. Selain itu → tab utama.

Jangan render tab di belakang layar kunci. Jangan biarkan deep link membuka layar terproteksi saat terkunci.

### 13.4 Route Files

Route hanya:

- re-export screen,
- membaca params,
- mengatur `Stack.Screen` options.

Tidak ada SQL, service call, atau aturan bisnis di route.

### 13.5 Modal dan Sheet

- Payment sheet: komponen `BottomSheet` di dalam layar Kasir, bukan route. Keranjang tetap hidup.
- Form produk/pengeluaran: route modal `presentation: 'modal'`.
- Konfirmasi destruktif: `ConfirmDialog` custom, bukan `Alert.alert` mentah.
- Struk: route `/kasir/struk/[id]`.
- Retur: route `/transaksi/[id]/retur`.

### 13.6 Deep Link

- Scheme: `ravikapos`.
- Deep link hanya untuk navigasi internal dan testing.
- Jangan mengandalkan deep link untuk data sensitif.
- Validasi params dengan Zod sebelum dipakai.

### 13.7 Test IDs

Format:

```text
<screen>.<element>.<action>
```

Contoh:

- `pos.product.123`
- `pos.pay.button`
- `pos.cash.confirm`
- `product.form.save`
- `return.qty.input`
- `close.actual-cash.input`
- `backup.create.button`

Gunakan testID stabil untuk Maestro. Jangan memakai teks yang bisa berubah.

---

## 14. UI System

### 14.1 Theme Token

`src/global.css` memakai Uniwind semantic tokens.

`src/global.css` memakai daftar token lengkap dari `docs/DESIGN_SYSTEM.md` 11.3. Contoh token lama di bagian ini dihapus karena memakai nilai teal yang tidak sesuai design system. Jika ada perbedaan, DESIGN_SYSTEM menang.

Aturan:

- Jangan memakai hex langsung di komponen.
- Gunakan `bg-background`, `text-foreground`, `border-border`, `bg-primary`.
- Dark mode mengikuti sistem.
- Semua tema mendefinisikan token yang sama.
- Token JS yang dibutuhkan animasi memakai `@theme static`.

### 14.2 Komponen Wajib

| Komponen                 | Fungsi                                                    |
| ------------------------ | --------------------------------------------------------- |
| `Screen`                 | Safe area, background, status bar                         |
| `ScrollScreen`           | Keyboard handling dan scroll                              |
| `Header`                 | Judul, back, aksi                                         |
| `Button`                 | Variant primary/secondary/ghost/danger, loading, disabled |
| `IconButton`             | Aksi ikon dengan accessibility label                      |
| `Input`                  | Text input dengan label/error                             |
| `CurrencyInput`          | Input rupiah                                              |
| `QuantityInput`          | Input qty desimal                                         |
| `SearchInput`            | Search dengan clear                                       |
| `Select`                 | Pilihan tunggal                                           |
| `Checkbox` / `SwitchRow` | Boolean                                                   |
| `Card`                   | Container                                                 |
| `ListItem`               | Baris data                                                |
| `Badge`                  | Status                                                    |
| `Sheet`                  | RN Modal slide sheet (Gorhom tidak dipakai runtime M2)    |
| `ConfirmDialog`          | Konfirmasi destruktif                                     |
| `Toast`                  | Feedback singkat                                          |
| `EmptyState`             | Empty dengan aksi                                         |
| `ErrorState`             | Error dengan retry                                        |
| `Skeleton`               | Loading                                                   |
| `Divider`                | Pemisah                                                   |
| `FormField`              | Integrasi RHF                                             |

### 14.3 UI Rules

1. Semua tombol minimal 44dp.
2. Semua ikon punya `accessibilityLabel`.
3. Status tidak boleh hanya warna; gunakan teks/ikon.
4. Jangan menaruh logika bisnis di komponen.
5. Jangan memformat uang dengan `toFixed`.
6. Jangan memakai `Alert.alert` untuk konfirmasi utama; pakai `ConfirmDialog`.
7. Jangan memakai `FlatList` untuk grid produk besar; pakai FlashList.
8. Jangan membuat animasi yang menunda checkout.
9. Hormati reduced motion.
10. Test light mode, dark mode, dan font scale 1.3.

### 14.4 Motion

- Durasi 150–250 ms.
- Sheet memakai RN Modal slide; Gorhom tidak dipakai runtime M2.
- Animasi masuk/keluar memakai Reanimated.
- Jangan animasi angka total saat checkout.
- Hormati `AccessibilityInfo.isReduceMotionEnabled`.
- Jangan memakai animasi untuk menyembunyikan loading.

### 14.5 Lists

- Grid produk: FlashList, 2 kolom.
- Riwayat transaksi: FlashList.
- Mutasi stok: FlashList.
- Laporan: ScrollView + tabel sederhana.
- Gunakan `testID` per item.
- Gunakan `keyExtractor` stabil.
- Jangan render semua item sekaligus.

### 14.6 Accessibility

- Touch target 44dp.
- Kontras WCAG AA.
- `accessibilityRole`, `accessibilityLabel`, `accessibilityState`.
- Font scaling tidak memotong layout.
- Currency input membaca nilai dengan benar.
- Error form terhubung ke field.
- Jangan mengandalkan placeholder sebagai label.

### 14.7 Formatting

- Uang: `Rp15.000` atau `Rp 15.000`; pilih satu dan konsisten.
- Qty: `0,5 kg`.
- Tanggal: `03 Des 2026`.
- Waktu: `14:05`.
- Persen: `10%`.
- Selisih kas: tanda `+`/`-` dan warna+teks.

---

## 15. Error Handling

### 15.1 Error Class

```ts
// src/core/domain/errors.ts
export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'PRODUCT_NOT_FOUND'
  | 'PRODUCT_INACTIVE'
  | 'SKU_DUPLICATE'
  | 'CATEGORY_IN_USE'
  | 'CATEGORY_NOT_FOUND'
  | 'CATEGORY_DUPLICATE'
  | 'STOCK_TRACKING_DISABLED'
  | 'INVARIANT_VIOLATION'
  | 'EXPENSE_CATEGORY_IN_USE'
  | 'PRODUCT_IN_USE'
  | 'CART_EMPTY'
  | 'DISCOUNT_EXCEEDED'
  | 'CASH_INSUFFICIENT'
  | 'TRANSACTION_NOT_FOUND'
  | 'RETURN_NOT_FOUND'
  | 'RETURN_QTY_EXCEEDED'
  | 'RETURN_ALREADY_COMPLETE'
  | 'RETURN_REFUND_EXCEEDED'
  | 'EXPENSE_INVALID_DATE'
  | 'EXPENSE_NOT_FOUND'
  | 'EXPENSE_DATE_LOCKED'
  | 'EXPENSE_CATEGORY_NOT_FOUND'
  | 'EXPENSE_CATEGORY_DUPLICATE'
  | 'EXPENSE_CATEGORY_DEFAULT'
  | 'CLOSE_DATE_INVALID'
  | 'CLOSE_NOT_FOUND'
  | 'CLOSE_EXPECTED_NEGATIVE'
  | 'AUTH_PIN_INVALID'
  | 'AUTH_PIN_LOCKED'
  | 'BACKUP_INVALID'
  | 'BACKUP_TOO_LARGE'
  | 'BACKUP_SCHEMA_NEWER'
  | 'BACKUP_INTEGRITY_FAILED'
  | 'RESTORE_FAILED'
  | 'DB_INIT_FAILED'
  | 'DB_WRITE_FAILED'
  | 'UNKNOWN';

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly userMessage: string,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError { /* ... */ }
export class ConflictError extends AppError { /* ... */ }
export class NotFoundError extends AppError { /* ... */ }
export class AuthError extends AppError { /* ... */ }
export class BackupError extends AppError { /* ... */ }
export class DatabaseError extends AppError { /* ... */ }
```

### 15.2 Result vs Exception

| Situasi                              | Mekanisme                 |
| ------------------------------------ | ------------------------- |
| Validasi form                        | Zod + RHF                 |
| Aturan bisnis yang bisa gagal        | `Result`                  |
| Produk tidak ditemukan saat checkout | `Result` error            |
| SKU duplikat                         | `Result` error            |
| Retur melebihi qty                   | `Result` error            |
| PIN salah                            | `Result` error            |
| Backup invalid                       | `Result` error            |
| SQLite error tak terduga             | Exception `DatabaseError` |
| Bug programmer                       | Exception                 |
| Render error                         | Error boundary            |

Service WAJIB mengembalikan `Result` untuk kegagalan bisnis yang normal. Jangan memakai exception untuk alur yang bisa diprediksi.

### 15.3 Error Code Catalog

| Code                      | User Message                                   | Kapan                      |
| ------------------------- | ---------------------------------------------- | -------------------------- |
| `VALIDATION_FAILED`       | Periksa kembali isian.                         | Zod gagal                  |
| `PRODUCT_NOT_FOUND`       | Produk tidak ditemukan.                        | Checkout produk hilang     |
| `PRODUCT_INACTIVE`        | Produk sudah tidak dijual.                     | Checkout produk nonaktif   |
| `SKU_DUPLICATE`           | SKU sudah dipakai produk lain.                 | Unique constraint          |
| `CATEGORY_IN_USE`         | Kategori masih dipakai produk.                 | Hapus kategori             |
| `CATEGORY_NOT_FOUND`      | Kategori tidak ditemukan.                      | Ubah/hapus kategori        |
| `CATEGORY_DUPLICATE`      | Nama kategori sudah dipakai.                   | Buat/ubah kategori         |
| `STOCK_TRACKING_DISABLED` | Produk ini tidak melacak stok.                 | Penyesuaian stok           |
| `INVARIANT_VIOLATION`     | Terjadi kesalahan data.                        | Bug invariant domain       |
| `EXPENSE_CATEGORY_IN_USE` | Kategori masih dipakai pengeluaran.            | Hapus kategori pengeluaran |
| `PRODUCT_IN_USE`          | Produk sudah punya riwayat.                    | Hapus produk               |
| `CART_EMPTY`              | Keranjang masih kosong.                        | Checkout kosong            |
| `DISCOUNT_EXCEEDED`       | Diskon melebihi subtotal.                      | Diskon invalid             |
| `CASH_INSUFFICIENT`       | Uang diterima kurang dari total.               | Pembayaran tunai           |
| `TRANSACTION_NOT_FOUND`   | Transaksi tidak ditemukan.                     | Detail/struk transaksi     |
| `RETURN_NOT_FOUND`        | Retur tidak ditemukan.                         | Detail/struk retur         |
| `RETURN_QTY_EXCEEDED`     | Qty retur melebihi sisa.                       | Retur                      |
| `RETURN_ALREADY_COMPLETE` | Transaksi sudah diretur penuh.                 | Retur                      |
| `RETURN_REFUND_EXCEEDED`  | Refund melebihi nilai item.                    | Retur                      |
| `EXPENSE_INVALID_DATE`    | Tanggal pengeluaran tidak valid.               | Expense                    |
| `EXPENSE_NOT_FOUND`       | Pengeluaran tidak ditemukan.                    | Detail/ubah/hapus expense  |
| `EXPENSE_DATE_LOCKED`     | Tanggal sudah tercakup tutup buku.              | Ubah tanggal expense       |
| `EXPENSE_CATEGORY_NOT_FOUND` | Kategori pengeluaran tidak ditemukan.        | Expense                    |
| `EXPENSE_CATEGORY_DUPLICATE` | Nama kategori sudah dipakai.                 | Kategori pengeluaran       |
| `EXPENSE_CATEGORY_DEFAULT` | Kategori default tidak bisa dihapus.           | Hapus kategori             |
| `CLOSE_DATE_INVALID`      | Tanggal tutup buku tidak valid.                | Close                      |
| `CLOSE_NOT_FOUND`         | Tutup buku tidak ditemukan.                    | Rekap                      |
| `CLOSE_EXPECTED_NEGATIVE` | Kas seharusnya negatif. Periksa kas awal.      | Close                      |
| `AUTH_PIN_INVALID`        | PIN salah.                                     | PIN                        |
| `AUTH_PIN_LOCKED`         | Terlalu banyak percobaan. Coba lagi nanti.     | PIN                        |
| `BACKUP_INVALID`          | File backup tidak valid.                       | Restore                    |
| `BACKUP_TOO_LARGE`        | File backup terlalu besar.                     | Restore                    |
| `BACKUP_SCHEMA_NEWER`     | Backup berasal dari versi aplikasi lebih baru. | Restore                    |
| `BACKUP_INTEGRITY_FAILED` | Database backup rusak.                         | Restore                    |
| `RESTORE_FAILED`          | Restore gagal. Data lama tetap aman.           | Restore                    |
| `DB_INIT_FAILED`          | Database gagal dibuka.                         | Startup                    |
| `DB_WRITE_FAILED`         | Data gagal disimpan.                           | Write                      |
| `UNKNOWN`                 | Terjadi kesalahan. Coba lagi.                  | Fallback                   |

### 15.4 Error Boundary

- Root error boundary menangkap render error.
- Tampilkan layar ramah dengan tombol "Coba Lagi" dan "Buka Pengaturan".
- Jangan menampilkan stack trace.
- Log detail hanya di `__DEV__`.
- Jangan auto-reset data.

### 15.5 Logging

- `logger.debug` hanya di `__DEV__`.
- `logger.warn` untuk kondisi yang bisa dipulihkan.
- `logger.error` untuk kegagalan.
- Jangan log PIN, hash, nominal transaksi lengkap, atau isi backup.
- Log error code, ID, dan operasi.
- Tidak ada pengiriman log ke server.

### 15.6 TanStack Integration

- Query: `queryFn` memakai `unwrapResult`, `onError` menampilkan `ErrorState`.
- Mutation: `mutationFn` memakai `unwrapResult`, `onError` menampilkan toast atau field error.
- Form: submit lewat `useMutation`; map `ValidationError.details` ke `setError`.
- Jangan memanggil service tulis langsung dari komponen.
- Jangan menampilkan `error.message` mentah.

---

## 16. Security dan Privacy

### 16.1 Threat Model

| Ancaman                 | Dampak               | Mitigasi                                 |
| ----------------------- | -------------------- | ---------------------------------------- |
| HP dipegang orang lain  | Laporan terlihat     | PIN opsional, auto-lock 5 menit          |
| HP hilang/rusak         | Data hilang          | Backup manual, snapshot harian           |
| File backup bocor       | Data usaha terbaca   | Peringatan, enkripsi P1                  |
| Aplikasi dihapus        | Data hilang          | Peringatan di pengaturan                 |
| Database di-root        | Data terbaca         | Diterima di MVP, SQLCipher P1            |
| SQL injection           | Data rusak/bocor     | Drizzle parameterized, raw query binding |
| ZIP path traversal      | File sistem tertimpa | Allowlist entry backup                   |
| ZIP bomb                | Memori habis         | Batas ukuran uncompressed                |
| PIN brute force         | Akses UI             | PBKDF2 + cooldown                        |
| Tanggal perangkat salah | Laporan salah        | Tampilkan tanggal, dokumentasikan        |

### 16.2 PIN

- Opsional, 4–6 digit.
- Disimpan sebagai hash PBKDF2-SHA256.
- Parameter:
  - salt 16 byte,
  - derived key 32 byte,
  - iterasi 100.000,
  - `pin_algo_version = 1`.
- Salt dari `expo-crypto.getRandomBytes(16)`.
- Hash disimpan base64 di `app_settings`.
- Verifikasi memakai perbandingan constant-time.
- 5 percobaan salah → cooldown 30 detik.
- Lock saat cold start dan setelah background >= 5 menit.
- Lupa PIN: reset data atau restore backup dari layar kunci.
- Tidak ada biometrics di P0.
- PIN adalah gerbang UI, bukan enkripsi database.

### 16.3 Data at Rest

- SQLite tidak dienkripsi.
- File backup tidak dienkripsi.
- Jangan mengaktifkan SQLCipher di P0.
- UI wajib menjelaskan batasan ini.
- Enkripsi backup dan SQLCipher masuk P1.

### 16.4 Backup Security

- Hanya menerima entry `manifest.json` dan `database.sqlite`.
- Tolak path dengan `..`, absolute path, atau symlink.
- Batas ukuran uncompressed: 500 MB.
- Validasi manifest dengan Zod.
- Jalankan `PRAGMA integrity_check` pada database temp.
- Jangan restore file dengan schema lebih baru.
- Buat snapshot pre-restore.

### 16.5 Input dan SQL

- Drizzle query builder parameterized.
- Raw read model memakai `?` binding.
- Jangan interpolasi nama tabel/kolom dari input.
- Sort/order dari allowlist.
- Escape `%` dan `_` pada `LIKE`.
- Validasi params route dengan Zod.
- Validasi file name dan path.

### 16.6 Permission

- Tidak ada izin kamera, lokasi, kontak, mikrofon.
- Tidak ada broad storage permission.
- Backup/restore memakai document picker dan share sheet.
- Internet permission boleh ada untuk EAS Update, tetapi fitur inti tidak memakai jaringan.

### 16.7 Accepted Risks

| Risiko                                  | Status                            |
| --------------------------------------- | --------------------------------- |
| Database tidak terenkripsi              | Diterima P0                       |
| Backup tidak terenkripsi                | Diterima P0                       |
| PIN 6 digit bisa di-brute-force offline | Diterima P0, PBKDF2 memperlambat  |
| Tidak ada audit log pengguna            | Diterima single-user              |
| Data hilang jika HP rusak tanpa backup  | Diterima, backup wajib diingatkan |
| Tanggal perangkat bisa salah            | Diterima, tidak ada server time   |

---

## 17. Backup, Restore, Reset

### 17.1 Format `.ravika`

File `.ravika` adalah ZIP berisi:

```text
manifest.json
database.sqlite
```

Manifest:

```ts
const backupManifestSchema = z.object({
  formatVersion: z.literal(1),
  schemaVersion: z.number().int().nonnegative(),
  appVersion: z.string(),
  createdAt: z.iso.datetime(),
  businessName: z.string().nullable(),
  counts: z.object({
    products: z.number().int().nonnegative(),
    transactions: z.number().int().nonnegative(),
    returns: z.number().int().nonnegative(),
    expenses: z.number().int().nonnegative(),
  }),
});
```

`schemaVersion` = jumlah baris `__drizzle_migrations` saat backup.

### 17.2 Backup Manual

1. `db.$client.serializeAsync()`.
2. Baca business profile dan counts.
3. Buat manifest.
4. ZIP dengan `fflate` async.
5. Simpan ke `Paths.cache/backups/ravika-backup-YYYYMMDD-HHmmss.ravika`.
6. Share dengan `expo-sharing`.
7. Hapus file temp setelah share selesai.
8. Update `last_manual_backup_at`.

Jangan copy file SQLite mentah. Jangan memakai `-wal`/`-shm` mentah.

### 17.3 Snapshot Otomatis

- Lokasi: `Paths.document/backups/auto/`.
- Nama: `snapshot-YYYYMMDD-HHmmss.ravika`.
- Retensi 7 file terakhir.
- Dibuat saat aplikasi dibuka jika `last_snapshot_date` bukan hari ini dan `last_write_at > last_snapshot_at`, atau sebelum operasi tulis pertama hari itu.
- Mutation layer memanggil `await databaseManager.ensureDailySnapshotReady()` sebelum memanggil service tulis. Service tetap synchronous.
- Snapshot memakai format yang sama dengan backup manual.
- Snapshot bukan pengganti backup manual.

`app_settings` terkait:

- `last_snapshot_date`
- `last_snapshot_at`
- `last_write_at`
- `last_manual_backup_at`

Setiap service tulis memanggil `markDataChanged(tx)` untuk update `last_write_at`. Ini termasuk produk, kategori, checkout, retur, penyesuaian stok, pengeluaran, tutup buku, dan perubahan pengaturan.

### 17.4 Restore

Urutan aman:

1. Pilih file dengan `expo-document-picker`.
2. Baca ZIP dengan batas ukuran.
3. Validasi hanya entry `manifest.json` dan `database.sqlite`.
4. Parse manifest dengan Zod.
5. Tolak jika `schemaVersion` lebih baru dari aplikasi.
6. Ekstrak database ke file temp.
7. Buka DB temp dan jalankan `PRAGMA integrity_check`.
8. Buat snapshot pre-restore.
9. Tutup database aktif.
10. Rename `ravika.db` menjadi `ravika.db.pre-restore`.
11. Copy DB temp menjadi `ravika.db`.
12. Hapus `ravika.db-wal` dan `ravika.db-shm`.
13. Buka DB baru.
14. Jalankan migrasi jika schema lebih lama.
15. Jika sukses, hapus `ravika.db.pre-restore`.
16. Jika gagal, kembalikan `ravika.db.pre-restore`.
17. `queryClient.clear()`.
18. Reset Zustand.
19. Kunci aplikasi jika backup punya PIN.
20. Navigasi ke onboarding atau Beranda.

Jangan menimpa database aktif sebelum validasi selesai.

### 17.5 Reset

Reset dari pengaturan:

1. Konfirmasi teks `HAPUS`.
2. Minta PIN jika aktif.
3. Tawarkan backup manual.
4. Tutup database.
5. Hapus `ravika.db`, `-wal`, `-shm`.
6. Hapus snapshot otomatis.
7. Buka database baru.
8. Jalankan migrasi dan seed.
9. `queryClient.clear()`.
10. Reset Zustand.
11. Navigasi ke onboarding.

Reset dari layar kunci:

1. Konfirmasi teks `HAPUS`.
2. Tidak meminta PIN karena pengguna terkunci.
3. Peringatan kehilangan data.
4. Lanjutkan seperti reset pengaturan.

### 17.6 Pengingat Backup

- Tampilkan banner di Beranda/Pengaturan jika:
  - `last_manual_backup_at` null atau > 7 hari, atau
  - > 100 transaksi sejak backup manual terakhir.
- Banner tidak memblokir.
- Tombol "Backup Sekarang".
- Jangan spam toast.

### 17.7 Failure Handling

| Kegagalan                     | Perilaku                                       |
| ----------------------------- | ---------------------------------------------- |
| Serialize gagal               | Backup gagal, data aman                        |
| ZIP gagal                     | Backup gagal, data aman                        |
| Share gagal                   | File tetap ada, tampilkan path/retry           |
| Manifest invalid              | Restore ditolak                                |
| Integrity check gagal         | Restore ditolak                                |
| Schema terlalu baru           | Restore ditolak                                |
| Copy DB gagal                 | Kembalikan DB lama                             |
| Migrasi setelah restore gagal | Kembalikan DB lama                             |
| App crash saat restore        | Gunakan `.pre-restore` saat startup berikutnya |

### 17.8 Recovery Marker

Saat restore, tulis `restore.pending.json` di `Paths.document`:

```json
{
  "stage": "swapping",
  "preRestorePath": "...",
  "tempPath": "...",
  "startedAt": "..."
}
```

Saat startup, jika marker ada:

- Jika `ravika.db` valid, selesaikan restore dan hapus marker.
- Jika tidak, kembalikan `.pre-restore`.
- Jangan biarkan aplikasi berjalan dengan database setengah tertukar.

---

## 18. Receipt Generation

### 18.1 Sumber Data

Struk memakai:

- profil usaha saat ini untuk header,
- snapshot transaksi untuk item, qty, harga, diskon, total,
- snapshot transaksi untuk metode bayar,
- footer profil saat ini.

Struk TIDAK BOLEH menampilkan harga modal.

### 18.2 Struk Penjualan

Isi:

- nama usaha,
- alamat/telepon jika ada,
- nomor transaksi,
- tanggal dan waktu,
- item: nama, qty, harga, total baris,
- subtotal,
- diskon,
- total,
- metode bayar,
- uang diterima dan kembalian untuk tunai,
- footer.

### 18.3 Struk Retur

Isi:

- nama usaha,
- nomor retur,
- nomor transaksi asal,
- tanggal retur,
- item yang diretur,
- qty,
- refund,
- metode refund,
- footer.

### 18.4 Capture

```ts
const uri = await captureRef(receiptRef, {
  format: 'png',
  quality: 1,
  result: 'tmpfile',
  width: 720,
  height: Math.round((720 * layout.height) / layout.width),
});
```

Aturan:

- Render struk di layar preview sebelum capture.
- Untuk struk ulang, render hidden view dengan lebar tetap.
- Gunakan `collapsable={false}`.
- Tunggu layout selesai sebelum capture.
- Ukur lebar/tinggi preview via `onLayout`; PNG memakai lebar 720 dan tinggi proporsional.
- Background putih, padding 24.
- Jangan mencampur font scaling ekstrem ke gambar struk; gunakan layout tetap.
- Share PNG dengan `expo-sharing`.
- Share teks dengan `Share.share`.
- Hapus file temp setelah share.

### 18.5 Error

- Share gagal: transaksi tetap tersimpan.
- Struk bisa dibuka ulang dari detail transaksi.
- Jangan menandai transaksi gagal karena share gagal.
- Jangan menyimpan gambar struk permanen.

---

## 19. Testing Strategy

### 19.1 Pyramid

| Level          | Alat                  | Cakupan                                 |
| -------------- | --------------------- | --------------------------------------- |
| Unit domain    | Jest (Node)           | Money, qty, diskon, retur, close        |
| Integration DB | Jest + better-sqlite3 | Schema, migration, repository, service  |
| Component      | Jest + RNTL           | Form, cart, payment, receipt            |
| E2E            | Maestro               | Onboarding, sale, return, close, backup |
| Manual         | Perangkat             | Share, file picker, restore, font scale |

### 19.2 Jest Config

Dua project:

```js
module.exports = {
  projects: [
    {
      displayName: 'node',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/tests/**/*.node.test.ts'],
      transform: {
        '^.+\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }],
      },
    },
    {
      displayName: 'native',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/src/**/*.test.ts?(x)'],
      setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native|expo(nent)?|@expo(nent)?/.*|expo-router|react-navigation|@react-navigation/.*|react-native-svg|drizzle-orm|lucide-react-native|@gorhom|@shopify/flash-list))',
      ],
    },
  ],
};
```

Test timezone:

```bash
TZ=Asia/Jakarta jest
```

### 19.3 DB Test

```ts
// tests/helpers/test-db.ts
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from '@/db/schema';

export function createTestDb() {
  const sqlite = new Database(':memory:');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: './drizzle' });
  return { sqlite, db };
}
```

Aturan:

- Setiap test memakai database baru.
- Jangan memakai database produksi.
- Jangan mock Drizzle.
- Test service memakai `AppDeps` dengan fixed clock dan deterministic IDs.
- Test migrasi dari kosong dan dari versi sebelumnya.

### 19.4 Test Factories

- `createProduct`
- `createCategory`
- `createTransaction`
- `createReturn`
- `createExpense`
- `createDailyClose`
- `createDeps`

Factories mengembalikan row/DTO valid. Jangan mengulang setup manual di setiap test.

### 19.5 Component Test

Fokus:

- Form validasi.
- Keranjang menambah/mengubah qty.
- Diskon dan total.
- Pembayaran tunai.
- Retur qty.
- Empty/error state.
- Aksesibilitas label.

Jangan test implementasi internal komponen.

### 19.6 Maestro E2E

Flow minimum:

1. Onboarding.
2. Tambah produk.
3. Transaksi tunai.
4. Transaksi non-tunai.
5. Qty desimal.
6. Retur sebagian.
7. Retur penuh.
8. Pengeluaran.
9. Tutup buku.
10. PIN lock.
11. Backup manual (share sheet minimal).
12. Restore file fixture (jika memungkinkan).

Gunakan `clearState` untuk memulai bersih. Gunakan testID stabil.

### 19.7 Device Matrix

| Perangkat          | Fokus                          |
| ------------------ | ------------------------------ |
| Android 9, RAM 2GB | Performa, memori, font scaling |
| Android 14         | Kompatibilitas modern          |
| Android 7          | Smoke test minimum             |
| Offline mode       | Semua flow                     |
| Dark mode          | Kontras                        |
| Font scale 1.3     | Layout                         |

### 19.8 Coverage

Target:

- Domain: 90%.
- Service: 80%.
- UI critical: 70%.
- Jangan mengejar coverage untuk file generated.

### 19.9 Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run test:node
npm run test:native
npx maestro test e2e/maestro
```

### 19.10 What Not to Test

- Library internal.
- Expo native module internals.
- SQLite engine.
- Pixel-perfect snapshot yang rapuh.
- Timing animasi.

---

## 20. Performance

### 20.1 Budget

Mengikuti PRD:

| Metrik                    | Target       |
| ------------------------- | ------------ |
| Cold start                | < 3 detik    |
| Search 10.000 produk      | < 300 ms p95 |
| Tambah ke keranjang       | < 100 ms     |
| Simpan transaksi          | < 500 ms p95 |
| Laporan 100.000 transaksi | < 2 detik    |
| Backup 100.000 transaksi  | < 5 detik    |

### 20.2 Query Rules

- Semua list memakai `LIMIT`.
- Produk search memakai index nama/SKU jika memungkinkan.
- Jangan memakai `SELECT *` untuk list.
- Jangan memakai Drizzle sync untuk laporan berat.
- Jangan memanggil read model di render.
- Jangan memakai `LIKE` tanpa escape.
- Jangan memakai `OFFSET` besar untuk transaksi; pakai keyset.
- Jangan memakai `COUNT(*)` di setiap render.
- Jangan memakai subquery berkorelasi di list.
- Ukur query baru dengan `EXPLAIN QUERY PLAN`.

### 20.3 UI Rules

- FlashList untuk grid dan riwayat.
- `React.memo` hanya jika profiling menunjukkan perlu.
- Zustand selector untuk mencegah re-render.
- Jangan menyimpan derived total di store.
- Debounce search 200 ms.
- Gunakan `useDeferredValue` untuk input search jika perlu.
- Jangan animasi saat checkout.
- Jangan render struk hidden sampai dibutuhkan.

### 20.4 Profiling

- Gunakan React DevTools.
- Gunakan Expo SQLite inspector (Shift+M).
- Gunakan `EXPLAIN QUERY PLAN`.
- Profil di Android 9 RAM 2GB.
- Buat data uji 10.000 produk dan 100.000 transaksi.
- Ukur cold start, search, checkout, report, backup.

### 20.5 Scale Assumptions

- 10.000 produk.
- 100.000 transaksi.
- 500.000 item transaksi.
- 5 tahun data.
- Backup < 500 MB.
- Satu pengguna aktif.

Jika asumsi terlampaui, evaluasi:

- FTS5 untuk search.
- Arsip transaksi lama.
- Read replica connection.
- Pagination keyset untuk semua list.

---

## 21. Build, Release, CI

### 21.1 `app.config.ts`

```ts
import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'RAVIKA POS',
  slug: 'ravika-pos',
  scheme: 'ravikapos',
  version: '0.1.0', // naik ke 1.0.0 di M6
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    package: 'com.ravika.pos', // placeholder, ganti sebelum rilis
    versionCode: 1,
  },
  plugins: ['expo-router'],
  experiments: {
    typedRoutes: true,
  },
  updates: {
    url: process.env.EAS_UPDATE_URL ?? '',
    checkAutomatically: 'NEVER',
    fallbackToCacheTimeout: 0,
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? '',
    },
  },
};

export default config;
```

Jika EAS Update belum dikonfigurasi, hapus blok `updates` dan jangan publish update.

### 21.2 EAS Profiles

```json
{
  "cli": {
    "version": ">= 16.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "channel": "development"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true,
      "channel": "production"
    }
  },
  "submit": {
    "production": {}
  }
}
```

### 21.3 EAS Update Policy

- Di P0, EAS Update hanya disiapkan, belum dipakai untuk distribusi rutin.
- `checkAutomatically: 'NEVER'`.
- Tidak ada pengecekan update otomatis saat sesi aktif.
- Tombol "Cek Update" manual masuk P1.
- Sampai tombol itu ada, perbaikan dirilis lewat build binary baru.
- Publish hanya untuk perbaikan JS yang tidak mengubah native dependency.
- `runtimeVersion` mengikuti `appVersion`.
- Jangan publish update yang mengubah schema tanpa migration yang kompatibel.
- Uji update di channel preview sebelum production.
- Jika tidak yakin, build binary baru.

### 21.4 CI

```yaml
name: CI

on:
  push:
  pull_request:

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx expo-doctor
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run db:check
      - run: npm test -- --runInBand
```

Maestro dijalankan lokal atau nightly, bukan gate PR utama.

### 21.5 Release Checklist

1. `npx expo-doctor`.
2. `npx expo install --fix`.
3. `npm run lint`.
4. `npm run typecheck`.
5. `npm run test`.
6. `npm run db:check`.
7. Uji migrasi dari versi sebelumnya.
8. Uji backup/restore round-trip.
9. Uji force close saat checkout.
10. Uji di Android 9 2GB dan Android 14.
11. Build preview APK.
12. Uji manual share struk, restore, dark mode, font scale.
13. Build production AAB.
14. Tag versi.
15. Publish update manual jika perlu.

### 21.6 Versioning

- `version` semver.
- `android.versionCode` auto-increment production.
- `runtimeVersion` = `appVersion`.
- Channel: `development`, `preview`, `production`.
- Jangan menaikkan `runtimeVersion` tanpa build binary baru.

---

## 22. Coding Conventions

### 22.1 TypeScript

- `strict: true`.
- `noUncheckedIndexedAccess: true`.
- `noImplicitOverride: true`.
- `forceConsistentCasingInFileNames: true`.
- Jangan memakai `any`. Gunakan `unknown` dan narrow.
- Gunakan `satisfies` untuk objek konfigurasi.
- Gunakan `import type` untuk tipe.
- Jangan memakai enum TypeScript; gunakan union literal.
- Jangan memakai namespace.
- Jangan memakai `as` kecuali setelah validasi.

### 22.2 File dan Import

- File kebab-case.
- Komponen PascalCase export.
- Hook `use-*.ts`.
- Service `*.service.ts`.
- Repository `*.repository.ts`.
- Schema `*.schema.ts`.
- Test `*.test.ts`.
- Route file hanya default export.
- Import alias `@/*` untuk `src/*`.
- Jangan import dalam feature lain selain `index.ts`.
- Jangan membuat barrel export selain `features/*/index.ts` dan `db/schema/index.ts`.

### 22.3 SQL dan Drizzle

- Nama tabel/kolom `snake_case`.
- Key TypeScript `camelCase`.
- Jangan memakai `SELECT *` di list.
- Jangan memakai string interpolation di raw SQL.
- Jangan memakai `db.run` dengan input tanpa binding.
- Jangan mengubah schema tanpa migration.
- Jangan memakai `drizzle-kit push`.
- Jangan memakai `Date` di query key.
- Jangan memakai float untuk uang.

### 22.4 React

- Function component.
- Hook di atas.
- Jangan conditional hook.
- Jangan memakai `useEffect` untuk data fetching; pakai TanStack Query.
- Jangan memakai `useEffect` untuk derived state; hitung saat render.
- Jangan memakai `useMemo` tanpa alasan performa.
- Jangan memakai index array sebagai key untuk list dinamis.
- Jangan memakai `console.log`.
- Jangan memakai `Alert.alert` untuk konfirmasi utama.

### 22.5 Komentar

- Komentar hanya untuk "mengapa", bukan "apa".
- Jangan mengomentari kode yang jelas.
- Jangan menghapus komentar pengguna tanpa alasan.
- Tandai shortcut dengan `shortcut: <batas>, <kapan upgrade>`.
- Jangan meninggalkan TODO tanpa pemilik.

### 22.6 Logging

- `logger.debug` hanya `__DEV__`.
- `logger.warn` untuk kondisi pulih.
- `logger.error` untuk kegagalan.
- Jangan log PIN, hash, nominal lengkap, atau isi backup.
- Jangan log data pribadi.

---

## 23. Checklists

### 23.1 Menambah Fitur Baru

1. Baca PRD dan ARCHITECTURE.
2. Tentukan feature pemilik.
3. Tentukan tabel yang dibaca/ditulis.
4. Tentukan query key dan invalidasi.
5. Tentukan error code.
6. Buat domain function + test.
7. Buat repository.
8. Buat service + transaksi.
9. Buat hook TanStack Query.
10. Buat komponen dan screen.
11. Buat route tipis.
12. Tambah test component jika perlu.
13. Tambah Maestro flow jika alur kritis.
14. Jalankan lint, typecheck, test.
15. Update dokumen jika ada keputusan baru.

### 23.2 Menambah Tabel atau Kolom

1. Ubah schema Drizzle.
2. Tambah relations jika perlu.
3. Tambah index jika perlu.
4. Jalankan `npx drizzle-kit generate`.
5. Review SQL.
6. Tambah custom SQL jika perlu.
7. Tambah seed jika perlu.
8. Tambah test migrasi dari kosong dan versi sebelumnya.
9. Update `docs/PRD.md` data model.
10. Update `docs/ARCHITECTURE.md` table ownership.
11. Jalankan `drizzle-kit check`.
12. Jalankan test DB.

### 23.3 Menambah Query

1. Tentukan read/write.
2. Jika write, masuk service dan transaksi.
3. Jika read kecil, repository Drizzle.
4. Jika read berat, read model async.
5. Tambah index jika filter/join.
6. Tambah query key.
7. Tambah invalidasi.
8. Tambah loading/error/empty state.
9. Ukur dengan `EXPLAIN QUERY PLAN`.
10. Tambah test.

### 23.4 Menambah Screen

1. Tentukan route.
2. Buat screen di feature.
3. Buat route tipis.
4. Tambah header dan safe area.
5. Tambah loading/error/empty.
6. Tambah testID.
7. Tambah accessibility label.
8. Cek back behavior.
9. Cek font scaling.
10. Cek dark mode.

### 23.5 Menambah Dependency

1. Apakah P0 membutuhkan?
2. Apakah Expo SDK sudah menyediakan?
3. Apakah kompatibel Expo Go?
4. Apakah menambah native code?
5. Apakah menambah ukuran bundle signifikan?
6. Apakah lisensi aman?
7. Pasang dengan `expo install` atau `npm install`.
8. Jalankan `expo-doctor`.
9. Tambah ADR.
10. Update dokumen.

### 23.6 Sebelum Merge

1. Lint.
2. Typecheck.
3. Test unit.
4. Test DB.
5. Test component.
6. Cek tidak ada `console.log`.
7. Cek tidak ada `any`.
8. Cek tidak ada SQL di komponen.
9. Cek tidak ada query key manual.
10. Cek error code.
11. Cek aksesibilitas.
12. Cek performa query baru.

---

## 24. ADR Log

| ADR     | Keputusan                                        | Alasan                                | Konsekuensi                            |
| ------- | ------------------------------------------------ | ------------------------------------- | -------------------------------------- |
| ADR-001 | Modular monolith feature-first                   | Batas fitur jelas, mudah tumbuh       | Butuh disiplin import                  |
| ADR-002 | Drizzle stable + hybrid read model               | Type-safe CRUD, laporan async         | Dua gaya akses DB                      |
| ADR-003 | TanStack Query untuk data DB                     | Cache, invalidasi, pagination standar | Satu dependency dan query key disiplin |
| ADR-004 | Zod + RHF + drizzle-zod                          | Validasi berlapis, error form rapi    | Versi Zod/Drizzle harus selaras        |
| ADR-005 | Custom Uniwind + Lucide                          | Konsisten, ringan, kontrol penuh      | Komponen dasar dirawat sendiri         |
| ADR-006 | Jest + RNTL + better-sqlite3 + Maestro           | Uang/stok teruji, alur nyata teruji   | CI native module dan E2E               |
| ADR-007 | PBKDF2 di SQLite                                 | Backup membawa PIN, sesuai PRD        | PIN bukan enkripsi data                |
| ADR-008 | ZIP fflate + serializeAsync                      | Satu file, konsisten, Expo Go         | ZIP besar diproses di JS               |
| ADR-009 | Result untuk bisnis, exception untuk bug         | Error eksplisit, bug terpisah         | Adapter di TanStack                    |
| ADR-010 | date-fns v4                                      | Fungsi tanggal lengkap, locale id     | Satu dependency                        |
| ADR-011 | Reanimated + Gorhom + FlashList                  | UX halus, list besar cepat            | Setup Babel/Gesture Root               |
| ADR-012 | npm, Node 22, ESLint + Prettier, EAS             | Standar Expo, CI sederhana            | Build cloud                            |
| ADR-013 | Tanpa enkripsi dan telemetry P0                  | Sesuai PRD, sederhana                 | Risiko keamanan diterima               |
| ADR-014 | Android-only P0                                  | Fokus UMKM Android                    | Web/iOS ditunda                        |
| ADR-015 | Fallback Drizzle RC jika stable tidak kompatibel | Menjaga momentum Expo 57              | Harus uji migration dan API            |

### ADR-001 — Feature-First Modular Monolith

**Status:** Accepted.

**Context:** Aplikasi akan tumbuh ke grosir, F&B, dan jasa. Layer-first global folders akan sulit dirawat.

**Decision:** Gunakan fitur sebagai unit utama. Setiap fitur punya components, domain, hooks, repositories, services, screens, dan public API.

**Consequences:** Import lint dan disiplin public API diperlukan. Shared code harus dipindahkan ke `ui`, `core`, atau `db`.

### ADR-002 — Drizzle Stable + Hybrid Read Model

**Status:** Accepted.

**Context:** Drizzle memberi schema type-safe dan migration generator, tetapi driver Expo synchronous. Laporan 100.000 transaksi tidak boleh memblokir UI.

**Decision:** Gunakan Drizzle stable untuk CRUD dan transaksi. Gunakan `db.$client` async untuk dashboard dan laporan berat.

**Consequences:** Ada dua gaya akses database. Dokumen ini dan code review harus menjaga batasnya.

### ADR-003 — TanStack Query

**Status:** Accepted.

**Context:** Banyak layar membaca SQLite dan perlu loading/error/pagination/invalidasi konsisten.

**Decision:** Gunakan TanStack Query untuk semua read yang berasal dari database. Zustand hanya state sementara.

**Consequences:** Query key dan invalidasi wajib disiplin.

### ADR-004 — Zod + React Hook Form + drizzle-zod

**Status:** Accepted.

**Context:** Form produk, pengeluaran, retur, PIN, dan backup membutuhkan validasi konsisten.

**Decision:** drizzle-zod untuk schema dasar, Zod untuk aturan bisnis, RHF untuk state form.

**Consequences:** Validasi service tetap wajib. Versi Zod dan drizzle-zod harus selaras.

### ADR-005 — Custom Uniwind + Lucide

**Status:** Accepted.

**Context:** Uniwind sudah aktif. UI kit pihak ketiga membawa styling sendiri.

**Decision:** Buat design system kecil di `src/ui` dengan semantic token Uniwind dan ikon Lucide.

**Consequences:** Komponen dasar harus dibuat dan dirawat.

### ADR-006 — Testing Stack

**Status:** Accepted.

**Context:** Uang, stok, dan retur tidak boleh salah. SQL dan migrasi perlu diuji cepat.

**Decision:** Jest + RNTL untuk unit/komponen, better-sqlite3 untuk DB integration, Maestro untuk E2E.

**Consequences:** CI membutuhkan native build `better-sqlite3`; service harus menerima `AppDeps`.

### ADR-007 — PIN PBKDF2 di SQLite

**Status:** Accepted.

**Context:** PRD meminta backup membawa PIN. Database tidak terenkripsi.

**Decision:** Simpan hash PBKDF2-SHA256 + salt di `app_settings`.

**Consequences:** PIN ikut backup. Keamanan hanya gerbang UI.

### ADR-008 — Backup ZIP

**Status:** Accepted.

**Context:** Backup harus satu file dan konsisten meskipun WAL aktif.

**Decision:** `serializeAsync()` + `fflate` ZIP + manifest.

**Consequences:** ZIP besar diproses di JS. Perlu batas ukuran dan cleanup.

### ADR-009 — Result + Exception

**Status:** Accepted.

**Context:** Banyak kegagalan bisnis normal. TanStack Query membutuhkan error untuk `onError`.

**Decision:** Service mengembalikan `Result`; adapter mengubah Result gagal menjadi exception untuk TanStack. Bug dan kegagalan sistem tetap exception.

**Consequences:** Setiap service harus konsisten. Mutation memakai `unwrapResult`; form memetakan `ValidationError.details`.

### ADR-010 — date-fns v4

**Status:** Accepted.

**Context:** Laporan membutuhkan rentang tanggal, awal bulan, dan format Indonesia.

**Decision:** Gunakan date-fns v4 dengan locale `id`.

**Consequences:** Satu dependency tambahan. Business date tetap lokal.

### ADR-011 — UI Runtime

**Status:** Accepted.

**Context:** Bottom sheet dan grid produk besar membutuhkan performa dan gesture yang baik.

**Decision:** Reanimated + Gorhom + FlashList.

**Consequences:** Perlu `GestureHandlerRootView`, `BottomSheetModalProvider`, dan Babel preset Expo.

### ADR-012 — Tooling

**Status:** Accepted.

**Context:** Proyek baru, satu platform, ekosistem Expo.

**Decision:** npm, Node 22, ESLint + Prettier, EAS Build + EAS Update manual.

**Consequences:** CI dan build cloud. Tidak ada auto-update saat sesi aktif.

### ADR-013 — Tanpa Enkripsi dan Telemetry

**Status:** Accepted.

**Context:** PRD P0 tidak meminta enkripsi dan melarang pengiriman data.

**Decision:** SQLite dan backup tidak dienkripsi. Tidak ada Sentry/analytics.

**Consequences:** Risiko diterima dan wajib dijelaskan di UI.

### ADR-014 — Android-Only

**Status:** Accepted.

**Context:** Target pengguna adalah UMKM Android.

**Decision:** P0 hanya Android. Web dan iOS tidak didukung.

**Consequences:** Jangan menambah kode platform lain.

### ADR-015 — Fallback Drizzle RC

**Status:** Proposed.

**Context:** Drizzle stable 0.45.4 mungkin tidak sepenuhnya kompatibel dengan Expo SDK 57.

**Decision:** Jika verifikasi install gagal, naikkan seluruh paket Drizzle ke `1.0.0-rc.6`, uji migration dan query, lalu ubah status ADR menjadi Accepted.

**Consequences:** Risiko RC diterima sementara. Jangan mencampur stable dan RC.

---

## 25. Risiko dan Keputusan Ditunda

### 25.1 Risiko

| Risiko                                  | Dampak                 | Mitigasi                                |
| --------------------------------------- | ---------------------- | --------------------------------------- |
| Drizzle stable tidak kompatibel Expo 57 | Blocker setup          | Verifikasi awal, fallback RC, ADR-015   |
| Drizzle sync memblokir UI               | Jank                   | Hybrid read model, index, pagination    |
| Laporan SQL lambat                      | Target performa gagal  | Index, query plan, read model async     |
| better-sqlite3 gagal build di CI        | CI merah               | Cache, build tools, pin versi           |
| Reanimated/Gorhom versi tidak cocok     | Sheet rusak            | Ikuti `expo install`, `expo-doctor`     |
| ZIP backup besar                        | Memori/timeout         | Batas ukuran, async fflate, progress    |
| Restore setengah jalan                  | Data rusak             | Pre-restore snapshot, marker, safe swap |
| PIN brute force                         | Akses UI               | PBKDF2, cooldown                        |
| Database tidak terenkripsi              | Data terbaca jika root | Diterima P0, SQLCipher P1               |
| Backup tidak terenkripsi                | File bocor             | Peringatan, enkripsi P1                 |
| Tanggal perangkat salah                 | Laporan salah          | Tampilkan tanggal, dokumentasi          |
| Bundle ID placeholder                   | Rilis gagal            | Ganti sebelum build pertama             |
| Scope creep                             | MVP molor              | P0 freeze, ADR                          |

### 25.2 Ditunda

| Topik                     | Target |
| ------------------------- | ------ |
| SQLCipher                 | P1     |
| Enkripsi backup           | P1     |
| Cloud backup              | P1     |
| Purchase, supplier, utang | P1     |
| Customer dan piutang      | P1     |
| Barcode kamera            | P1     |
| Printer thermal           | P1     |
| PPN                       | P1     |
| Varian produk             | P1/P2  |
| Multi-outlet              | P2     |
| F&B                       | P2     |
| Jasa                      | P2     |
| Peran karyawan            | P2     |
| Grafik dan PDF            | P2     |
| Cloud sync                | P3     |

---

## 26. Appendix

### 26.1 Install Commands

```bash
# Expo modules
npx expo install \
  expo-sqlite \
  expo-file-system \
  expo-sharing \
  expo-document-picker \
  expo-crypto \
  expo-splash-screen \
  expo-constants \
  expo-updates \
  react-native-svg \
  react-native-reanimated \
  react-native-worklets \
  react-native-gesture-handler \
  react-native-view-shot \
  @shopify/flash-list

# Pure JS runtime
npm install \
  drizzle-orm@0.45.4 \
  drizzle-zod@0.8.3 \
  zod@4 \
  react-hook-form@7 \
  @hookform/resolvers@7 \
  @tanstack/react-query@5 \
  zustand@5 \
  date-fns@4 \
  @noble/hashes@2 \
  fflate@0.8 \
  lucide-react-native \
  @gorhom/bottom-sheet@5

# Dev
npm install -D \
  drizzle-kit@0.31.11 \
  babel-plugin-inline-import \
  jest-expo \
  @testing-library/react-native \
  better-sqlite3 \
  @types/better-sqlite3 \
  @types/jest \
  eslint \
  eslint-config-expo \
  eslint-config-prettier \
  prettier
```

Jika `expo install` memilih versi berbeda, ikuti versi Expo. Jangan memaksa versi yang tidak kompatibel.

### 26.2 `tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "src/uniwind-types.d.ts"
  ]
}
```

Jika Expo CLI belum menyelesaikan alias `@/*`, aktifkan `experiments.tsconfigPaths` di `app.config.ts`.

### 26.3 `babel.config.js`

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ['inline-import', { extensions: ['.sql'] }],
    ],
  };
};
```

Reanimated plugin sudah ditangani `babel-preset-expo`. Jangan menambah plugin Reanimated manual.

### 26.4 `metro.config.js`

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

// Drizzle migration SQL
config.resolver.sourceExts.push('sql');

module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});
```

Uniwind WAJIB menjadi wrapper terluar.

### 26.5 `package.json` Scripts

```json
{
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "lint": "expo lint",
    "typecheck": "tsc --noEmit",
    "test": "TZ=Asia/Jakarta jest",
    "test:node": "TZ=Asia/Jakarta jest --selectProjects node",
    "test:native": "TZ=Asia/Jakarta jest --selectProjects native",
    "db:generate": "drizzle-kit generate",
    "db:check": "drizzle-kit check",
    "check": "npm run lint && npm run typecheck && npm run db:check && npm run test"
  }
}
```

### 26.6 Tipe Kunci

```ts
// src/db/types.ts
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from './schema';

export type AppDatabase = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
export type AppTransaction = Parameters<
  Parameters<AppDatabase['transaction']>[0]
>[0];
```

```ts
// src/core/domain/clock.ts
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};
```

```ts
// src/core/utils/ids.ts
import * as Crypto from 'expo-crypto';

export interface IdGenerator {
  newId(): string;
}

export const cryptoIdGenerator: IdGenerator = {
  newId: () => Crypto.randomUUID(),
};
```

### 26.7 Query Key Example

```ts
const productsKey = queryKeys.products.list({
  search: 'gula',
  categoryId: null,
  activeOnly: true,
});
// ['products', 'list', { search: 'gula', categoryId: null, activeOnly: true }]
```

### 26.8 Error Code List

`VALIDATION_FAILED`, `PRODUCT_NOT_FOUND`, `PRODUCT_INACTIVE`, `SKU_DUPLICATE`, `CATEGORY_IN_USE`, `EXPENSE_CATEGORY_IN_USE`, `PRODUCT_IN_USE`, `CART_EMPTY`, `DISCOUNT_EXCEEDED`, `CASH_INSUFFICIENT`, `RETURN_QTY_EXCEEDED`, `RETURN_ALREADY_COMPLETE`, `RETURN_REFUND_EXCEEDED`, `EXPENSE_INVALID_DATE`, `EXPENSE_NOT_FOUND`, `EXPENSE_DATE_LOCKED`, `EXPENSE_CATEGORY_NOT_FOUND`, `EXPENSE_CATEGORY_DUPLICATE`, `EXPENSE_CATEGORY_DEFAULT`, `CLOSE_DATE_INVALID`, `CLOSE_NOT_FOUND`, `CLOSE_EXPECTED_NEGATIVE`, `AUTH_PIN_INVALID`, `AUTH_PIN_LOCKED`, `BACKUP_INVALID`, `BACKUP_TOO_LARGE`, `BACKUP_SCHEMA_NEWER`, `BACKUP_INTEGRITY_FAILED`, `RESTORE_FAILED`, `DB_INIT_FAILED`, `DB_WRITE_FAILED`, `UNKNOWN`.

### 26.9 Glossary

| Istilah        | Arti                                           |
| -------------- | ---------------------------------------------- |
| AppDeps        | `{ db, clock, ids }` yang diberikan ke service |
| AppDatabase    | Tipe Drizzle database aplikasi                 |
| AppTransaction | Tipe transaksi Drizzle                         |
| Business date  | Tanggal lokal operasional `YYYY-MM-DD`         |
| DTO            | Objek datar hasil query untuk UI               |
| Feature        | Modul domain di `src/features`                 |
| HPP            | Harga Pokok Penjualan                          |
| Ledger         | Riwayat mutasi stok                            |
| Qty milli      | Qty integer skala 1/1000                       |
| Read model     | Query async khusus baca/laporan                |
| Result         | Union `ok`/`err` untuk error bisnis            |
| Snapshot       | Salinan konsisten database                     |
| Stale          | Data/snapshot yang sudah usang                 |

### 26.10 Referensi

- PRD: `docs/PRD.md`.
- Expo SQLite SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/>
- Expo FileSystem SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/filesystem/>
- Expo Router: <https://docs.expo.dev/router/introduction/>
- Expo Reanimated SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/>
- Expo Gesture Handler SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/gesture-handler/>
- Expo FlashList SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/flash-list/>
- Drizzle Expo SQLite: <https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite>
- Drizzle Transactions: <https://orm.drizzle.team/docs/sqlite/transactions>
- Uniwind Docs: <https://docs.uniwind.dev/>
- Uniwind Theming: <https://docs.uniwind.dev/theming/global-css>
- TanStack Query: <https://tanstack.com/query/latest>
- date-fns: <https://date-fns.org/>
- fflate: <https://github.com/101arrowz/fflate>
- @noble/hashes: <https://github.com/paulmillr/noble-hashes>

---

## Penutup

Dokumen ini mengunci arsitektur MVP RAVIKA POS.

Aturan terakhir:

1. Jangan menambah fitur di luar P0 tanpa persetujuan.
2. Jangan mengubah schema tanpa migration.
3. Jangan menaruh SQL di UI.
4. Jangan memakai float untuk uang.
5. Jangan mengorbankan backup dan restore.
6. Jika ragu, baca PRD, lalu tulis ADR.

Fitur berikutnya adalah grosir dan kelontong. Arsitektur ini sudah menyiapkan ruang untuk purchase, supplier, utang, piutang, pelanggan, dan harga bertingkat tanpa membongkar inti retail.

---
Nama Dokumen: "Spesifikasi Teknis M0 — Foundation"
Versi: "1.0"
Status: "Done — gate M0 lulus"
Tanggal: "3 Desember 2026"
Milestone: "M0 Foundation"
Dokumen Acuan: "`docs/PRD.md` v1.0, `docs/ARCHITECTURE.md` v1.0, `docs/DESIGN_SYSTEM.md` v1.0, `docs/ROADMAP.md` v1.0"
Target Rilis: "v0.1 Foundation"
Model Eksekusi: "Solo developer + AI agent"
Package Android: "`com.ravika.pos`"
Versi Aplikasi M0: "`0.1.0` (`versionCode` 1)"
---

# SPESIFIKASI TEKNIS — M0 FOUNDATION

| Field             | Nilai                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Nama Dokumen      | Spesifikasi Teknis M0 — Foundation                                                                    |
| Versi             | 1.0                                                                                                   |
| Status            | Done — gate M0 lulus                                                                                     |
| Tanggal           | 3 Desember 2026                                                                                       |
| Milestone         | M0 Foundation                                                                                         |
| Dokumen Acuan     | `docs/PRD.md` v1.0, `docs/ARCHITECTURE.md` v1.0, `docs/DESIGN_SYSTEM.md` v1.0, `docs/ROADMAP.md` v1.0 |
| Target Rilis      | v0.1 Foundation                                                                                       |
| Model Eksekusi    | Solo developer + AI agent                                                                             |
| Package Android   | `com.ravika.pos`                                                                                      |
| Versi Aplikasi M0 | `0.1.0` (`versionCode` 1)                                                                             |

---

## Daftar Isi

- [SPESIFIKASI TEKNIS — M0 FOUNDATION](#spesifikasi-teknis--m0-foundation)
  - [Daftar Isi](#daftar-isi)
  - [0. Tujuan Dokumen](#0-tujuan-dokumen)
    - [0.1 Kata Kunci Normatif](#01-kata-kunci-normatif)
    - [0.2 Keputusan yang Dikunci](#02-keputusan-yang-dikunci)
    - [0.3 Drift Dokumen yang Diselesaikan](#03-drift-dokumen-yang-diselesaikan)
  - [1. Ruang Lingkup](#1-ruang-lingkup)
    - [1.1 Termasuk](#11-termasuk)
    - [1.2 Tidak Termasuk](#12-tidak-termasuk)
    - [1.3 Definition of Done M0](#13-definition-of-done-m0)
  - [2. Prasyarat](#2-prasyarat)
  - [3. Urutan Eksekusi](#3-urutan-eksekusi)
  - [4. Struktur Repo Target M0](#4-struktur-repo-target-m0)
  - [5. M0-E1 — Tooling dan Dependency](#5-m0-e1--tooling-dan-dependency)
    - [5.1 Tujuan](#51-tujuan)
    - [5.2 Langkah](#52-langkah)
    - [5.3 `package.json` Scripts](#53-packagejson-scripts)
    - [5.4 `tsconfig.json`](#54-tsconfigjson)
    - [5.5 `babel.config.js`](#55-babelconfigjs)
    - [5.6 `metro.config.js`](#56-metroconfigjs)
    - [5.7 `drizzle.config.ts`](#57-drizzleconfigts)
    - [5.8 `eslint.config.js`](#58-eslintconfigjs)
    - [5.9 `.prettierrc`](#59-prettierrc)
    - [5.10 `.nvmrc`](#510-nvmrc)
    - [5.11 Verifikasi Drizzle](#511-verifikasi-drizzle)
    - [5.12 Acceptance E1](#512-acceptance-e1)
  - [6. M0-E2 — App Shell dan Provider](#6-m0-e2--app-shell-dan-provider)
    - [6.1 Tujuan](#61-tujuan)
    - [6.2 `app.config.ts`](#62-appconfigts)
    - [6.3 Route](#63-route)
    - [6.4 Provider](#64-provider)
    - [6.5 Splash](#65-splash)
    - [6.6 Guards](#66-guards)
    - [6.7 Tabs](#67-tabs)
    - [6.8 Fatal Error](#68-fatal-error)
    - [6.9 Acceptance E2](#69-acceptance-e2)
  - [7. M0-E3 — Database Foundation](#7-m0-e3--database-foundation)
    - [7.1 Tujuan](#71-tujuan)
    - [7.2 Schema](#72-schema)
      - [`src/db/schema/system.ts`](#srcdbschemasystemts)
      - [`src/db/schema/finance.ts`](#srcdbschemafinancets)
      - [`src/db/schema/index.ts`](#srcdbschemaindexts)
    - [7.3 Custom Index](#73-custom-index)
    - [7.4 Seed](#74-seed)
    - [7.5 `src/db/client.ts`](#75-srcdbclientts)
    - [7.6 `src/db/database-manager.ts`](#76-srcdbdatabase-managerts)
    - [7.7 Snapshot Stub](#77-snapshot-stub)
    - [7.8 `src/db/types.ts`](#78-srcdbtypests)
    - [7.9 Test DB](#79-test-db)
    - [7.10 Acceptance E3](#710-acceptance-e3)
  - [8. M0-E4 — Design Foundation](#8-m0-e4--design-foundation)
    - [8.1 Tujuan](#81-tujuan)
    - [8.2 `src/global.css`](#82-srcglobalcss)
    - [8.3 `src/ui/theme/tokens.ts`](#83-srcuithemetokensts)
    - [8.4 `cn`](#84-cn)
    - [8.5 Komponen Wajib](#85-komponen-wajib)
    - [8.6 `/dev/ui`](#86-devui)
    - [8.7 Acceptance E4](#87-acceptance-e4)
  - [9. M0-E5 — Test dan CI](#9-m0-e5--test-dan-ci)
    - [9.1 Jest](#91-jest)
    - [9.2 Test Minimum M0](#92-test-minimum-m0)
    - [9.3 Maestro Smoke](#93-maestro-smoke)
    - [9.4 CI](#94-ci)
    - [9.5 Acceptance E5](#95-acceptance-e5)
  - [10. M0-E7 — Logo dan Aset](#10-m0-e7--logo-dan-aset)
    - [10.1 Tujuan](#101-tujuan)
    - [10.2 Pipeline](#102-pipeline)
    - [10.3 `src/ui/theme/logo.ts`](#103-srcuithemelogots)
    - [10.4 Acceptance E7](#104-acceptance-e7)
  - [11. M0-E6 — Release Foundation](#11-m0-e6--release-foundation)
    - [11.1 EAS](#111-eas)
    - [11.2 Acceptance E6](#112-acceptance-e6)
  - [12. Bukti Exit Gate](#12-bukti-exit-gate)
  - [13. Exit Gate Checklist](#13-exit-gate-checklist)
  - [14. Risiko M0](#14-risiko-m0)
  - [15. Handoff Akhir M0](#15-handoff-akhir-m0)
  - [16. Yang Tidak Boleh Dilakukan di M0](#16-yang-tidak-boleh-dilakukan-di-m0)

---

## 0. Tujuan Dokumen

Dokumen ini mengubah epic M0 di `docs/ROADMAP.md` menjadi spesifikasi yang bisa dieksekusi tanpa keputusan teknis terbuka. Dokumen ini:

- mengunci keputusan yang sebelumnya ambigu,
- menetapkan file, konfigurasi, dependency, dan urutan kerja,
- menetapkan acceptance criteria per epic,
- menetapkan bukti yang wajib dikumpulkan di exit gate,
- mencatat drift antar dokumen dan cara menyelesaikannya.

Dokumen ini **tidak** menambah scope P0. Semua fitur bisnis tetap berada di M1–M4.

### 0.1 Kata Kunci Normatif

| Kata        | Arti              |
| ----------- | ----------------- |
| WAJIB       | Harus dipenuhi.   |
| TIDAK BOLEH | Dilarang.         |
| SEBAIKNYA   | Direkomendasikan. |
| BOLEH       | Opsional.         |

### 0.2 Keputusan yang Dikunci

| #    | Topik               | Keputusan                                                                                                                                              | Alasan                                                                    |
| ---- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| D-01 | Drizzle             | `drizzle-orm@0.45.4` + `drizzle-kit@0.31.11` dicoba lebih dulu. Timebox verifikasi sampai M0-E3. Jika gagal, pindah ke `1.0.0-rc.6` dan catat ADR-015. | Stable adalah default dokumen. RC hanya fallback.                         |
| D-02 | Schema M0           | Hanya 3 tabel: `business_profile`, `app_settings`, `expense_categories`.                                                                               | Cukup membuktikan migration, seed, dan test. Schema P0 penuh milik M1-E1. |
| D-03 | Application ID      | `com.ravika.pos`.                                                                                                                                      | Keputusan pemilik. Permanen setelah Play Store.                           |
| D-04 | Build preview       | EAS cloud build profil `preview` (APK), dipasang di device Android fisik.                                                                              | Sesuai exit gate roadmap.                                                 |
| D-05 | Aset brand          | Varian putih/hitam, lockup, app icon, dan splash digenerate dari `assets/logo.png` memakai alpha mask.                                                 | Tidak ada brand kit resmi. Mono recolor disetujui sebagai varian resmi.   |
| D-06 | Node lokal          | Pin Node 22 lewat `.nvmrc`. Mesin saat ini Node 26.9 dan hanya punya Node 24 di nvm.                                                                   | Expo SDK 57 dan `better-sqlite3` diuji pada Node 22.                      |
| D-07 | Versi aplikasi M0   | `0.1.0`, bukan `1.0.0`.                                                                                                                                | Mengikuti peta rilis ROADMAP. `1.0.0` ditetapkan di M6-E1.                |
| D-08 | Sumber token visual | `docs/DESIGN_SYSTEM.md` menang atas contoh token di `docs/ARCHITECTURE.md` 14.1.                                                                       | DESIGN_SYSTEM lebih baru dan lebih lengkap.                               |

### 0.3 Drift Dokumen yang Diselesaikan

| Lokasi                 | Drift                                | Resolusi M0                                                                                                  |
| ---------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `ARCHITECTURE.md` 14.1 | Primary `#0f766e`, canvas `#f8fafc`. | Diganti mengikuti `DESIGN_SYSTEM.md` 2.6/11.3: primary `#0066EE`, canvas `#F7F9FC`. Update dokumen di M0-E4. |
| `ARCHITECTURE.md` 21.1 | `version: '1.0.0'`.                  | M0 memakai `0.1.0`. Beri catatan bahwa versi mengikuti milestone.                                            |
| `ARCHITECTURE.md` 14.1 | Nama token tidak lengkap.            | `global.css` memakai daftar token lengkap dari `DESIGN_SYSTEM.md` 11.3.                                      |
| `PRD.md` 13.2          | Menyebut `schema_migrations`.        | Implementasi memakai `__drizzle_migrations` sesuai ARCH 8.4. Tidak membuat tabel duplikat.                   |
| `AGENTS.md`            | `app.json` masih scaffold.           | M0 menghapus `app.json`, memakai `app.config.ts`.                                                            |

Jika dokumen lain berbeda dari spesifikasi ini, urutan menang: PRD untuk perilaku, DESIGN_SYSTEM untuk visual, spesifikasi ini untuk keputusan teknis M0.

---

## 1. Ruang Lingkup

### 1.1 Termasuk

- Tooling, dependency, scripts, lint, typecheck, test.
- App shell, provider, tabs, splash, fatal error.
- Database client, PRAGMA, migration runner, seed, test DB.
- Design token, komponen dasar, `/dev/ui`.
- Jest, RNTL, better-sqlite3, GitHub Actions.
- `app.config.ts`, `eas.json`, EAS project, preview APK.
- Logo varian, lockup, app icon, splash.

### 1.2 Tidak Termasuk

- Onboarding, PIN, profil usaha.
- Produk, kategori, stok.
- Kasir, checkout, struk, retur.
- Pengeluaran, tutup buku, laporan, dashboard.
- Backup/restore penuh. Hanya stub snapshot.
- Maestro suite lengkap. Hanya smoke flow.
- P1/P2/P3, salon/F&B, printer, kamera, cloud, QRIS, multi-user, multi-outlet.

### 1.3 Definition of Done M0

M0 selesai jika seluruh checklist di Bagian 13 lulus dengan bukti, bukan hanya kode ada.

---

## 2. Prasyarat

| Prasyarat            | Status Saat Ini                                      | Aksi                                                      |
| -------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| Node 22              | Mesin Node 26.9; nvm hanya berisi 24                 | `nvm install 22`, `nvm use 22`, lalu verifikasi `node -v` |
| npm                  | 11.19.1                                              | Tidak ada aksi                                            |
| Git remote           | `github.com/Rumahkodingku/ravika-pos-cross-platform` | Tidak ada aksi                                            |
| Expo account         | Belum diverifikasi                                   | Login `npx eas-cli@latest login`                          |
| EAS project          | Belum ada                                            | `npx eas-cli@latest init` di M0-E6                        |
| Device Android fisik | Belum terpasang                                      | Hubungkan via USB, aktifkan debugging                     |
| adb                  | Tersedia                                             | `adb devices` harus menampilkan device                    |
| Maestro              | Tersedia di `~/.maestro/bin/maestro`                 | Tidak ada aksi                                            |
| Python + Pillow      | Pillow belum ada; `uv` tersedia                      | Pakai `uv run --with pillow` untuk script aset            |

**Gate:** M0-E1 TIDAK BOLEH dimulai sebelum `node -v` menunjukkan `v22.x`.

---

## 3. Urutan Eksekusi

```text
E1 Tooling
  → E2 App shell
  → E3 Database
  → E4 Design foundation
  → E5 Test + CI
  → E7 Brand assets
  → E6 Release foundation
  → Exit gate
```

E7 dikerjakan sebelum E6 supaya preview APK sudah memakai icon dan splash final. Urutan ini deviasi kecil dari roadmap; dependency dan exit gate tidak berubah.

Satu epic selesai sebelum epic berikutnya. Jangan membuka dua epic sekaligus.

---

## 4. Struktur Repo Target M0

```text
.
├── .github/workflows/ci.yml
├── .nvmrc
├── app.config.ts              # menggantikan app.json
├── babel.config.js
├── drizzle.config.ts
├── drizzle/                   # SQL + migrations.js + meta
├── eas.json
├── eslint.config.js
├── jest.config.js
├── jest.setup.ts
├── metro.config.js
├── scripts/brand-assets.py
├── e2e/maestro/smoke.yaml
├── tests/
│   ├── db/migrate.node.test.ts
│   ├── db/seed.node.test.ts
│   ├── helpers/test-db.ts
│   └── node/tooling.node.test.ts
├── assets/
│   ├── logo.png
│   └── brand/
│       ├── logo-mark-color.png
│       ├── logo-mark-white.png
│       ├── logo-mark-black.png
│       ├── logo-lockup-light.png
│       ├── logo-lockup-dark.png
│       ├── app-icon.png
│       ├── app-icon-foreground.png
│       ├── app-icon-monochrome.png
│       ├── splash-light.png
│       └── splash-dark.png
└── src/
    ├── app/
    │   ├── _layout.tsx
    │   ├── (tabs)/
    │   │   ├── _layout.tsx
    │   │   ├── index.tsx
    │   │   ├── kasir.tsx
    │   │   ├── produk.tsx
    │   │   ├── laporan.tsx
    │   │   └── lainnya.tsx
    │   └── dev/ui.tsx
    ├── core/
    │   ├── domain/{result,errors,clock}.ts
    │   ├── query/query-client.ts
    │   └── utils/{cn,ids,logger}.ts
    ├── db/
    │   ├── schema/{system,finance,index}.ts
    │   ├── client.ts
    │   ├── database-manager.ts
    │   ├── seed.ts
    │   ├── snapshot.ts
    │   └── types.ts
    ├── features/
    │   ├── dev/{screens/dev-ui-screen.tsx,index.ts}
    │   └── system/{screens/loading-screen.tsx,screens/fatal-error-screen.tsx,hooks/use-app-guard.ts,index.ts}
    ├── providers/
    │   ├── app-providers.tsx
    │   ├── database-provider.tsx
    │   └── toast-provider.tsx
    ├── ui/
    │   ├── components/
    │   │   ├── screen.tsx
    │   │   ├── header.tsx
    │   │   ├── button.tsx
    │   │   ├── icon-button.tsx
    │   │   ├── input.tsx
    │   │   ├── card.tsx
    │   │   ├── badge.tsx
    │   │   ├── empty-state.tsx
    │   │   ├── error-state.tsx
    │   │   ├── skeleton.tsx
    │   │   └── brand-lockup.tsx
    │   └── theme/{tokens.ts,logo.ts}
    └── global.css
```

Aturan tetap: setiap file di `src/app/` adalah route. Tidak ada SQL, service, atau aturan bisnis di route.

---

## 5. M0-E1 — Tooling dan Dependency

### 5.1 Tujuan

Dependency inti terpasang, versi terkunci, lint/typecheck/test bisa dijalankan, dan konfigurasi Metro/Babel/TypeScript siap untuk Drizzle.

### 5.2 Langkah

1. `nvm install 22 && nvm use 22`.
2. Tambah `.nvmrc` berisi `22`.
3. Pasang paket Expo dengan `npx expo install`:

```bash
npx expo install \
  expo-sqlite \
  expo-file-system \
  expo-sharing \
  expo-document-picker \
  expo-crypto \
  expo-splash-screen \
  expo-constants \
  expo-dev-client \
  expo-updates \
  react-native-svg \
  react-native-reanimated \
  react-native-worklets \
  react-native-gesture-handler \
  react-native-view-shot \
  @shopify/flash-list \
  react-native-safe-area-context \
  react-native-screens \
  expo-linking
```

1. Pasang runtime pure JS:

```bash
npm install --save-exact \
  drizzle-orm@0.45.4 \
  drizzle-zod@0.8.3
npm install \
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
```

1. Pasang dev tools:

```bash
npm install --save-exact --save-dev \
  drizzle-kit@0.31.11 \
  jest-expo@57.0.6 \
  @react-native/jest-preset@0.86.3 \
  jest@29.7.0 \
  @testing-library/react-native@14.1.1 \
  test-renderer@1.2.0 \
  eslint-config-expo@57.0.2
npm install --save-dev --save-exact --legacy-peer-deps react-dom@19.2.3 eslint@9.39.5 @types/jest@29.5.14 babel-preset-expo@57.0.17
npm install --save-dev \
  babel-plugin-inline-import \
  better-sqlite3 \
  @types/better-sqlite3 \
  @types/jest \
  eslint \
  eslint-config-prettier \
  prettier
```

1. Jangan memasang `jest` 30. `jest-expo@57` memakai babel-jest 29.
2. Jangan menambah plugin Reanimated manual. `babel-preset-expo` sudah menanganinya.
3. Jangan meng-upgrade Uniwind/Tailwind di M0. Versi scaffold `uniwind@1.0.5` dan `tailwindcss@~4.1.16` dipakai. Upgrade ditinjau di M4.

### 5.3 `package.json` Scripts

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
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "check": "npm run lint && npm run typecheck && npm run db:check && npm run test"
  },
  "engines": {
    "node": ">=22.13"
  }
}
```

Hapus script `ios` dan `web`. P0 Android saja.

### 5.4 `tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "forceConsistentCasingInFileNames": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "node_modules/uniwind/types.d.ts",
    "src/uniwind-types.d.ts"
  ]
}
```

`src/types/uniwind.d.ts` berisi `import 'uniwind/types';` dan `src/types/css.d.ts` mendeklarasikan `*.css`. Keduanya membuat typecheck lulus di CI sebelum Metro men-generate `src/uniwind-types.d.ts`.

### 5.5 `babel.config.js`

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
```

### 5.6 `metro.config.js`

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('sql');

module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './src/uniwind-types.d.ts',
});
```

`withUniwindConfig` WAJIB tetap wrapper terluar.

### 5.7 `drizzle.config.ts`

```ts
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

### 5.8 `eslint.config.js`

```js
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'drizzle/*', 'coverage/*'],
    rules: {
      'no-console': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
]);
```

Pengecualian `console` hanya di `src/core/utils/logger.ts` lewat komentar eslint satu baris.

### 5.9 `.prettierrc`

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

### 5.10 `.nvmrc`

```text
22
```

### 5.11 Verifikasi Drizzle

E1 hanya menetapkan kandidat stable. Verifikasi runtime WAJIB di E3:

1. App membuka `ravika.db`.
2. Migration pertama jalan di Expo Go/development build.
3. Insert dan select dari tabel M0 berhasil.
4. `drizzle-kit generate` dan `check` lulus.

Jika salah satu gagal dan tidak selesai dalam 1 hari kerja, pindah seluruh paket Drizzle ke `1.0.0-rc.6`, jalankan ulang E3, dan catat ADR-015. Jangan mencampur stable dan RC.

### 5.12 Acceptance E1

- [ ] `node -v` = 22.x.
- [ ] `npx expo-doctor` lulus.
- [ ] `npm run lint` lulus.
- [ ] `npm run typecheck` lulus tanpa `src/uniwind-types.d.ts`.
- [ ] `npm test` lulus dengan minimal satu test tooling.
- [ ] `drizzle.config.ts` ada dan bisa dibaca `drizzle-kit`.
- [ ] Kandidat versi Drizzle tercatat di spec/handoff.

Catatan: `npm run db:check` dan `npm run check` penuh baru hijau setelah E3 punya schema dan migration.

---

## 6. M0-E2 — App Shell dan Provider

### 6.1 Tujuan

Aplikasi boot di Android, database init tidak crash, tabs tampil, splash hilang setelah init, dan kegagalan init menampilkan layar fatal yang aman.

### 6.2 `app.config.ts`

Hapus `app.json`. Buat `app.config.ts`:

```ts
import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'RAVIKA POS',
  slug: 'ravika-pos',
  scheme: 'ravikapos',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  icon: './assets/brand/app-icon.png',
  backgroundColor: '#F7F9FC',
  android: {
    package: 'com.ravika.pos',
    versionCode: 1,
    permissions: [],
    blockedPermissions: [
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.READ_CONTACTS',
      'android.permission.WRITE_CONTACTS',
    ],
    adaptiveIcon: {
      foregroundImage: './assets/brand/app-icon-foreground.png',
      backgroundColor: '#0066EE',
      monochromeImage: './assets/brand/app-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/brand/splash-light.png',
        imageWidth: 220,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
        dark: {
          image: './assets/brand/splash-dark.png',
          backgroundColor: '#000000',
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  updates: {
    enabled: false,
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  extra: {
    eas: {
      projectId: 'GANTI_SETELAH_EAS_INIT',
    },
  },
};

export default config;
```

Aturan:

- `projectId` diisi literal setelah `eas init`. Bukan secret.
- `updates.enabled: false` sampai M6. Jangan import `expo-updates` di runtime M0.
- `expo-status-bar` bukan config plugin. Hapus dari daftar plugin.
- Aset brand belum ada saat E2. Untuk sementara gunakan `assets/logo.png` di `icon` dan splash, lalu ganti di E7. Atau kerjakan E7 lebih awal jika build E2 gagal karena aset hilang. Jangan biarkan config menunjuk file yang tidak ada saat build.

### 6.3 Route

- Hapus `src/app/index.tsx`.
- Tambah `src/app/(tabs)/_layout.tsx`.
- Tambah lima tab: `index`, `kasir`, `produk`, `laporan`, `lainnya`.
- Tambah `src/app/dev/ui.tsx` yang re-export `DevUiScreen` dan hanya aktif di `__DEV__`.
- Root layout `src/app/_layout.tsx` mengimpor `../global.css` paling atas.

### 6.4 Provider

Urutan:

```tsx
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
```

- `QueryClient` memakai konfigurasi ARCH 10.2: `networkMode: 'always'`, `retry: false`, `staleTime: 30_000`, `gcTime: 300_000`, `refetchOnWindowFocus: false`, `refetchOnReconnect: false`.
- `DatabaseProvider` mengekspos `{ status, error, db, client, dbEpoch, retry }`.
- `ToastProvider` memakai Zustand, queue maksimal 3, durasi 4 detik, tidak untuk error field form.
- `RootNavigator` menampilkan loading, fatal error, atau `<Stack>`.

### 6.5 Splash

- `SplashScreen.preventAutoHideAsync()` di module scope root layout.
- `SplashScreen.setOptions({ duration: 200, fade: true })`.
- `hideAsync()` dipanggil setelah status database bukan `loading` dan root view sudah layout.
- Jangan hide sebelum navigator siap.

### 6.6 Guards

M0 hanya punya tiga status:

```ts
type AppGuardState = 'loading' | 'fatal' | 'ready';
```

- `loading` → `LoadingScreen`.
- `fatal` → `FatalErrorScreen` dengan tombol `Coba Lagi`.
- `ready` → tabs.

Onboarding dan PIN belum diimplementasikan. Jangan membuat route `/onboarding` atau `/kunci` kosong yang membuat app terjebak. Guard placeholder ditandai:

```ts
// shortcut: onboarding/PIN guards ditambahkan di M1-E2 dan M1-E3
```

### 6.7 Tabs

| File          | Label   | Icon Lucide    |
| ------------- | ------- | -------------- |
| `index.tsx`   | Beranda | `House`        |
| `kasir.tsx`   | Kasir   | `ShoppingCart` |
| `produk.tsx`  | Produk  | `Package`      |
| `laporan.tsx` | Laporan | `ChartColumn`  |
| `lainnya.tsx` | Lainnya | `Menu`         |

- Icon 24, `strokeWidth={2}`.
- Tab bar height 64 + bottom inset.
- Active tint `--color-primary`, inactive `--color-foreground-muted`, background `--color-surface`.
- Warna diambil lewat `useCSSVariable`, bukan hex.
- `headerShown: false`; setiap screen memakai `Header` sendiri.
- Placeholder screen hanya menampilkan judul dan status modul. Tidak ada data bisnis.

### 6.8 Fatal Error

- Kode error `DB_INIT_FAILED`.
- Pesan pengguna: `Database gagal dibuka.`
- Aksi: `Coba Lagi`.
- Jangan tampilkan stack trace, SQL, atau path database.
- Jangan auto-reset data.

### 6.9 Acceptance E2

- [ ] App boot di Android tanpa crash.
- [ ] Splash hilang setelah init.
- [ ] Lima tab bisa dibuka.
- [ ] DB init berhasil.
- [ ] Fatal screen tampil saat init dipaksa gagal (dev test).
- [ ] Tidak ada route onboarding/PIN setengah jadi.
- [ ] `global.css` diimpor hanya di root layout.

---

## 7. M0-E3 — Database Foundation

### 7.1 Tujuan

Client SQLite, PRAGMA, Drizzle, migration runner, seed, dan test DB bekerja. Schema M0 hanya tiga tabel.

### 7.2 Schema

#### `src/db/schema/system.ts`

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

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
  (table) => [sql`CHECK (${table.id} = 1)`],
);

export const appSettings = sqliteTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});
```

Jika bentuk callback constraint di atas tidak diterima versi Drizzle, gunakan `check('business_profile_singleton', sql`id = 1`)` dari `drizzle-orm/sqlite-core`. Yang penting CHECK ada di SQL final.

#### `src/db/schema/finance.ts`

```ts
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const expenseCategories = sqliteTable('expense_categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
});
```

#### `src/db/schema/index.ts`

```ts
export * from './system';
export * from './finance';
```

Tidak ada `relations.ts` di M0 karena belum ada relasi. Tambahkan di M1-E1.

### 7.3 Custom Index

Setelah `npx drizzle-kit generate`, buat migration custom:

```bash
npx drizzle-kit generate --custom --name=m0_expense_categories_index
```

Isi SQL:

```sql
CREATE UNIQUE INDEX expense_categories_name_unique
ON expense_categories (name COLLATE NOCASE);
```

Commit `drizzle/` termasuk `migrations.js` dan `meta/`.

### 7.4 Seed

Empat kategori default dengan ID deterministik:

| ID                                     | Nama           |
| -------------------------------------- | -------------- |
| `11111111-1111-4111-8111-111111111111` | Pembelian stok |
| `22222222-2222-4222-8222-222222222222` | Operasional    |
| `33333333-3333-4333-8333-333333333333` | Prive          |
| `44444444-4444-4444-8444-444444444444` | Lainnya        |

- `is_default = true`.
- Seed idempotent dan HANYA dijalankan saat instalasi baru (`appliedMigrationCount === 0`). Jangan menimpa perubahan pengguna.
- Gunakan `onConflictDoNothing()` atau `INSERT OR IGNORE`.
- Existing install TIDAK BOLEH di-seed ulang; kategori default yang dihapus pemilik tidak boleh muncul kembali.
- Tidak ada produk, transaksi, atau profil contoh.
- `business_profile` tetap kosong sampai onboarding M1.

### 7.5 `src/db/client.ts`

```ts
import * as SQLite from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

export function openAppDatabase() {
  const client = SQLite.openDatabaseSync('ravika.db', {
    enableChangeListener: false,
  });

  client.execSync('PRAGMA journal_mode = WAL');
  client.execSync('PRAGMA foreign_keys = ON');
  client.execSync('PRAGMA busy_timeout = 5000');
  client.execSync('PRAGMA synchronous = FULL');

  const db = drizzle(client, { schema });
  return { client, db };
}
```

Verifikasi `journal_mode` setelah PRAGMA. Jika hasil bukan `wal`, lempar `DatabaseError('DB_INIT_FAILED')`.

### 7.6 `src/db/database-manager.ts`

Urutan `initialize()`:

1. Buka client dan PRAGMA.
2. Buat instance Drizzle.
3. Cek `__drizzle_migrations` dan jumlah baris.
4. Jika sudah ada data, panggil snapshot pre-migration stub.
5. `await migrate(db, migrations)`.
6. `seedDefaultExpenseCategories(db)`.
7. Kembalikan `{ client, db }`.

Aturan:

- Migrasi berjalan sebelum UI utama dirender.
- Jangan `await` di dalam `db.transaction`.
- Jangan auto-reset database saat migrasi gagal.
- Jika migrasi gagal, tutup client dan lempar `DatabaseError('DB_INIT_FAILED')`.
- `retry()` menutup client lama, membuka baru, lalu menaikkan `dbEpoch`.

Import migrasi:

```ts
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../../drizzle/migrations';
```

### 7.7 Snapshot Stub

`src/db/snapshot.ts`:

```ts
export async function createPreMigrationSnapshot(client: SQLite.SQLiteDatabase) {
  const bytes = await client.serializeAsync();
  const dir = new Directory(Paths.document, 'backups', 'auto');
  dir.create({ intermediates: true, idempotent: true });
  const file = new File(dir, `snapshot-${timestamp}.sqlite`);
  file.write(bytes);
  return file.uri;
}
```

- `shortcut: snapshot mentah .sqlite, ganti dengan ZIP .ravika di M4-E1`
- Hanya dipanggil jika `__drizzle_migrations` sudah berisi baris.
- Kegagalan snapshot tidak boleh mencegah migrasi pertama pada instalasi baru. Untuk data lama, kegagalan snapshot WAJIB menggagalkan init dan menampilkan fatal screen.
- M4 wajib menguji round-trip dan perilaku WAL sebelum backup dianggap benar.

### 7.8 `src/db/types.ts`

```ts
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from './schema';

export type AppDatabase = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
export type AppTransaction = Parameters<
  Parameters<AppDatabase['transaction']>[0]
>[0];

export type AppDeps = {
  db: AppDatabase;
  clock: Clock;
  ids: IdGenerator;
};
```

`Clock` dan `IdGenerator` ada di `src/core`. M0 belum memakai `AppDeps` di fitur, tetapi tipe fondasi disiapkan.

### 7.9 Test DB

`tests/helpers/test-db.ts` memakai `better-sqlite3` dan migration folder yang sama. Setiap test membuat database baru. Jangan mock Drizzle.

Test minimum:

- Migrasi dari kosong membuat 3 tabel dan `__drizzle_migrations`.
- Seed membuat 4 kategori.
- Seed dua kali tetap 4 kategori.
- Nama kategori duplikat beda huruf ditolak unique index.
- Migrasi kedua tidak mengubah apa pun.

### 7.10 Acceptance E3

- [ ] `npm run db:generate` menghasilkan migration.
- [ ] `npm run db:check` lulus.
- [ ] Migration pertama jalan di Android.
- [ ] Seed 4 kategori ada.
- [ ] Test DB dari kosong lulus.
- [ ] `serializeAsync` stub menghasilkan file.
- [ ] Drizzle stable dikonfirmasi atau fallback RC dicatat.
- [ ] Tidak ada tabel M1+.

---

## 8. M0-E4 — Design Foundation

### 8.1 Tujuan

Token light/dark, komponen dasar, dan `/dev/ui` tampil benar di device. Semua komponen memakai token, bukan hex.

### 8.2 `src/global.css`

Gunakan token lengkap dari `DESIGN_SYSTEM.md` 11.3. Tambahan yang wajib:

```css
@theme {
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 999px;

  --text-display: 32px;
  --text-display--line-height: 40px;
  --text-h1: 24px;
  --text-h1--line-height: 32px;
  --text-h2: 20px;
  --text-h2--line-height: 28px;
  --text-h3: 18px;
  --text-h3--line-height: 24px;
  --text-body: 16px;
  --text-body--line-height: 24px;
  --text-body-sm: 14px;
  --text-body-sm--line-height: 20px;
  --text-caption: 12px;
  --text-caption--line-height: 16px;
  --text-overline: 12px;
  --text-overline--line-height: 16px;
  --text-amount-lg: 28px;
  --text-amount-lg--line-height: 36px;
  --text-amount-md: 20px;
  --text-amount-md--line-height: 28px;
  --text-amount-sm: 16px;
  --text-amount-sm--line-height: 24px;
  --text-receipt: 14px;
  --text-receipt--line-height: 20px;
  --text-receipt-strong: 14px;
  --text-receipt-strong--line-height: 20px;
}
```

Tambahan token receipt, nilainya sama di light dan dark:

```css
--color-receipt-surface: #ffffff;
--color-receipt-foreground: #000000;
--color-receipt-border: #cbd5e1;
```

Semua token warna lain WAJIB sama persis dengan `DESIGN_SYSTEM.md` 11.3. Jangan memakai nilai dari `ARCHITECTURE.md` 14.1.

### 8.3 `src/ui/theme/tokens.ts`

```ts
export const controlHeight = { sm: 44, md: 48, lg: 56 } as const;
export const iconSize = { xs: 16, sm: 20, md: 24, lg: 28, xl: 48 } as const;
export const motion = { press: 100, fast: 150, base: 200, slow: 250 } as const;
export const radius = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, full: 999 } as const;
```

Warna tidak diduplikasi di TS. Untuk kebutuhan JavaScript (tab bar, status bar), gunakan `useCSSVariable`.

### 8.4 `cn`

`src/core/utils/cn.ts`:

```ts
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}
```

Tidak memakai `clsx`, `tailwind-merge`, atau `cva`.

### 8.5 Komponen Wajib

| Komponen      | Kontrak Minimum                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `Screen`      | `children`, `className`, background, safe area kiri/kanan/bawah                                                                            |
| `Header`      | `title`, `showBack`, `actions`, background surface, border bottom, tinggi 56 + top inset                                                   |
| `Button`      | `variant` primary/secondary/ghost/danger, `size` sm/md/lg, `loading`, `disabled`, `leftIcon`, `rightIcon`, `onPress`, `accessibilityLabel` |
| `IconButton`  | `icon`, `accessibilityLabel` wajib, 44×44, hitSlop 8                                                                                       |
| `Input`       | `label`, `value`, `onChangeText`, `error`, `helper`, `leading`, `trailing`, `testID`                                                       |
| `Card`        | `children`, `className`, radius 16, border 1, padding 16, tanpa shadow                                                                     |
| `Badge`       | `variant` neutral/success/warning/danger/info, teks wajib                                                                                  |
| `EmptyState`  | `icon`, `title`, `body`, `actionLabel`, `onAction`                                                                                         |
| `ErrorState`  | `title`, `body`, `retryLabel`, `onRetry`                                                                                                   |
| `Skeleton`    | `className`, static/pulse halus, hidden dari screen reader                                                                                 |
| `BrandLockup` | `variant` light/dark, mark + wordmark, accessibilityLabel `RAVIKA POS`                                                                     |

Aturan:

- Semua interaktif minimal 44dp.
- Semua icon-only punya `accessibilityLabel`.
- Semua teks memakai `allowFontScaling` default.
- Jangan memakai `Alert.alert` untuk konfirmasi utama.
- Jangan memakai `StyleSheet` kecuali kebutuhan animasi.
- Jangan hardcode hex.
- Angka uang/qty memakai `tabular-nums`.

### 8.6 `/dev/ui`

Route `src/app/dev/ui.tsx` hanya re-export `DevUiScreen`. Screen aktif jika `__DEV__` atau `extra.devUi === true`. Preview EAS memakai `EXPO_PUBLIC_DEV_UI=1`; production tidak. Di luar itu, screen mengembalikan `<Redirect href="/" />`.

Isi:

- Semua token warna light/dark dengan nama token.
- Typography scale.
- Spacing 4–64.
- Radius.
- Button semua varian, size, loading, disabled.
- Input normal, helper, error, focus.
- Badge semua varian.
- Card, EmptyState, ErrorState, Skeleton.
- Header preview.
- Brand lockup light/dark.
- Theme toggle memakai `Appearance.setColorScheme('light' | 'dark' | null)`.
- Reset ke `null` saat unmount.
- Menampilkan jumlah migrasi dan jumlah kategori seed (bukti DB).
- testID `dev.theme.toggle`.

Tidak boleh terhubung ke data bisnis. Tidak boleh di-ship sebagai fitur production.

### 8.7 Acceptance E4

- [ ] Semua token tampil di `/dev/ui`.
- [ ] Light/dark switch berfungsi.
- [ ] Tidak ada kontras rusak di komponen dasar.
- [ ] Touch target 44dp.
- [ ] Font scale 1.3 tidak memotong.
- [ ] `ARCHITECTURE.md` 14.1 diperbarui agar tidak menyesatkan.
- [ ] Komponen dasar dipakai di app shell.
- [ ] Tidak ada hex di komponen.

---

## 9. M0-E5 — Test dan CI

### 9.1 Jest

Dua project:

```js
module.exports = {
  projects: [
    {
      displayName: 'node',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/tests/**/*.node.test.ts'],
      moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
      transform: {
        '^.+\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }],
      },
    },
    {
      displayName: 'native',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/src/**/*.test.ts?(x)'],
      setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
      moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
    },
  ],
};
```

`jest.setup.ts` mengimpor matcher RNTL dan mem-mock `uniwind` untuk test komponen:

```ts
import { jest } from '@jest/globals';
import '@testing-library/react-native/matchers';

jest.mock('uniwind', () => ({
  useCSSVariable: (variables: string | string[]) =>
    Array.isArray(variables) ? variables.map(() => '#000000') : '#000000',
}));
```

Jangan menyalin `transformIgnorePatterns` dari ARCH kecuali ada package yang gagal. Preset `jest-expo` sudah menangani Expo/RN.

### 9.2 Test Minimum M0

| File                                     | Isi                                       |
| ---------------------------------------- | ----------------------------------------- |
| `tests/node/tooling.node.test.ts`        | Jest berjalan                             |
| `tests/db/migrate.node.test.ts`          | Migrasi dari kosong, 3 tabel, idempotensi |
| `tests/db/seed.node.test.ts`             | 4 kategori, seed ganda, unique NOCASE     |
| `src/ui/components/button.test.tsx`      | Render, press, disabled, loading          |
| `src/ui/components/empty-state.test.tsx` | Aksi dan label aksesibilitas              |

Test DB memakai `better-sqlite3` dan `drizzle-orm/better-sqlite3/migrator`. Jangan mock Drizzle. RNTL 14 memakai `render` async; test komponen WAJIB `await render(...)`.

### 9.3 Maestro Smoke

`e2e/maestro/smoke.yaml`:

```yaml
appId: com.ravika.pos
---
- launchApp:
    clearState: true
- assertVisible: "Beranda"
- tapOn: "Kasir"
- assertVisible: "Kasir"
- tapOn: "Produk"
- assertVisible: "Produk"
- tapOn: "Laporan"
- assertVisible: "Laporan"
- tapOn: "Lainnya"
- assertVisible: "Lainnya"
```

Flow ini dijalankan manual di M0-E5/E6. Tidak menjadi gate CI PR.

### 9.4 CI

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  checks:
    runs-on: ubuntu-latest
    timeout-minutes: 20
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

Maestro tidak dijalankan di CI pada M0.

### 9.5 Acceptance E5

- [ ] `npm test` lulus.
- [ ] `npm test -- --runInBand` lulus.
- [ ] CI hijau di GitHub.
- [ ] Test DB membuat database dari kosong.
- [ ] Tidak ada test yang di-skip tanpa alasan.
- [ ] Maestro smoke lulus di device.

---

## 10. M0-E7 — Logo dan Aset

### 10.1 Tujuan

Semua varian brand tersedia, tajam di 24dp, app icon aman di mask Android, splash light/dark benar.

### 10.2 Pipeline

`scripts/brand-assets.py` dijalankan dengan:

```bash
uv run --with pillow python scripts/brand-assets.py
```

Script:

1. Baca `assets/logo.png`.
2. Trim transparent bounds.
3. Simpan mark color.
4. Buat mark putih dan hitam dari alpha mask.
5. Buat lockup light/dark dengan teks `RAVIKA` + `POS`.
6. Buat app icon 1024×1024.
7. Buat adaptive foreground 1024×1024 dengan safe zone.
8. Buat monochrome icon.
9. Buat splash light/dark.
10. Cetak dimensi dan alpha bbox setiap output.

Aturan:

- Mark minimal 24dp di header.
- Clear space 0.5× tinggi mark diatur di layout, bukan di file mark.
- App icon: background `#0066EE`, mark putih, lebar 70% canvas.
- Adaptive foreground: mark putih di dalam safe zone 66%.
- Splash light: background putih, mark color + wordmark.
- Splash dark: background hitam, mark putih + wordmark.
- Jangan gradient background.
- Jangan shadow, outline, glow, atau rotasi.
- Jangan memakai `assets/logo.png` mentah di UI kecil.

### 10.3 `src/ui/theme/logo.ts`

```ts
export const logoAssets = {
  color: require('../../../assets/brand/logo-mark-color.png'),
  white: require('../../../assets/brand/logo-mark-white.png'),
  black: require('../../../assets/brand/logo-mark-black.png'),
  lockupLight: require('../../../assets/brand/logo-lockup-light.png'),
  lockupDark: require('../../../assets/brand/logo-lockup-dark.png'),
} as const;
```

`BrandLockup` memilih varian berdasarkan `useColorScheme()`. Jangan `tintColor` logo full-color.

### 10.4 Acceptance E7

- [ ] Semua 10 file ada di `assets/brand/`.
- [ ] Mark tidak pecah di 24dp.
- [ ] App icon tidak terpotong mask.
- [ ] Splash light/dark benar.
- [ ] Logo putih dipakai di dark.
- [ ] Logo color tidak dipakai di dark/primary.
- [ ] `DESIGN_SYSTEM.md` Open Items diperbarui.

---

## 11. M0-E6 — Release Foundation

### 11.1 EAS

1. `npx eas-cli@latest login`.
2. `npx eas-cli@latest init` → salin project ID ke `extra.eas.projectId`.
3. Buat `eas.json`:

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "local"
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
      "channel": "production"
    }
  },
  "submit": {
    "production": {}
  }
}
```

1. Build preview:

```bash
npx eas-cli@latest build --profile preview --platform android --non-interactive
```

1. Unduh APK, pasang:

```bash
adb install -r ravika-pos-preview.apk
```

1. Catat build ID, git commit, versi, `versionCode`, model device, dan versi Android.

### 11.2 Acceptance E6

- [x] Preview APK terpasang di device/emulator.
- [ ] APK boot tanpa crash.
- [ ] Tabs tampil.
- [ ] App icon dan splash final tampil.
- [ ] Build berikutnya bisa diulang dari commit yang sama.
- [ ] Build ID dan device dicatat di handoff.

---

## 12. Bukti Exit Gate

Setiap item WAJIB punya bukti. Jangan menandai Done tanpa bukti.

| Gate                  | Bukti                                                       |
| --------------------- | ----------------------------------------------------------- |
| App boot Android      | Screenshot/video + model device + Android version           |
| DB init dan migration | Output test DB + jumlah migrasi di `/dev/ui`                |
| Tabs tampil           | Screenshot 5 tab                                            |
| `/dev/ui` tampil      | Screenshot light dan dark                                   |
| Token light/dark      | Screenshot komponen dasar di kedua tema                     |
| Logo varian lengkap   | Daftar file + screenshot header/app icon/splash             |
| Preview APK terpasang | Build ID + `adb shell dumpsys package com.ravika.pos` versi |
| CI hijau              | URL GitHub Actions run                                      |
| `npm run check` lulus | Output terminal                                             |
| Drizzle decision      | Catatan stable/RC di handoff dan docs                       |
| Tidak ada fitur P1    | Review diff                                                 |

---

## 13. Exit Gate Checklist

- [x] App boot di Android.
- [x] DB init dan migration jalan.
- [x] Tabs tampil.
- [x] `/dev/ui` tampil.
- [x] Token light/dark tampil.
- [x] Logo varian lengkap.
- [x] Preview APK terpasang di device/emulator.
- [x] CI hijau.
- [x] `npm run check` lulus.
- [x] Drizzle stable/RC decision tercatat.
- [x] Tidak ada fitur P1.
- [x] `npx expo-doctor` lulus.
- [x] Font scale 1.3 tidak memotong.
- [x] Touch target 44dp.
- [x] Maestro smoke lulus.
- [x] `docs/ARCHITECTURE.md` 14.1 dan 21.1 disinkronkan.
- [x] Status M0 di `docs/ROADMAP.md` diperbarui.

### 13.1 Bukti Verifikasi Lokal

| Item | Bukti |
| --- | --- |
| `npm run check` | Exit 0; 6 suite, 14 test lulus |
| `npx expo-doctor` | 21/21 checks passed |
| CI | GitHub Actions run 47054070955 pass (1m14s) |
| Maestro smoke | Flow 5 tab lulus di Pixel_7 |
| APK preview | Build `641bf842-7b25-4521-8866-f964c4f704bc`, version `0.1.0`, versionCode 1 |
| Device | Emulator Pixel_7 `sdk_gphone16k_x86_64`, Android 17 |
| DB | `/dev/ui` menunjukkan schema version 2 dan 4 kategori |
| Gallery | Light dan dark tampil; toggle tema bekerja |
| Splash | Light dan dark tampil benar |
| Font scale | 1.3 tidak memotong teks |
| Permission | Tidak ada kamera, lokasi, kontak, atau mikrofon |
| Backup OS | `android.allowBackup: false`; tidak ada cloud backup otomatis |
| Seed policy | Seed hanya instalasi baru; test `seed-policy.node.test.ts` lulus |
| Review fixes | allowBackup false, cleanup retry, seed gate, safe-area bawah, 10 token gallery + receipt type |
| CI review fix | GitHub Actions run 47061249406 pass |
| Drizzle | Stable `0.45.4` berjalan; migration dan seed sukses di device |

Catatan: M0 lulus di emulator Android 17. Device matrix fisik (Android 9 2GB, Android 14, Android 7 smoke) tetap menjadi gate M5. Pemilik menyetujui emulator sebagai bukti M0.

---

## 14. Risiko M0

| Risiko                                               | Trigger                          | Mitigasi                                                                          |
| ---------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------- |
| Node 22 belum terpasang                              | `nvm use 22` gagal               | `nvm install 22`; jangan pakai Node 26                                            |
| Drizzle stable tidak kompatibel                      | Migration/insert gagal di device | Fallback `1.0.0-rc.6`, catat ADR-015                                              |
| `expo-updates` mengganggu Expo Go                    | Warning saat boot                | Jangan import; `updates.enabled: false`; gunakan development build jika perlu     |
| `uniwind-types` belum ada                            | `className` error di CI          | Include `node_modules/uniwind/types.d.ts`; jalankan Metro sekali                  |
| Aset brand menunjuk file hilang                      | Build E2 gagal                   | Pakai `assets/logo.png` sementara; E7 sebelum E6                                  |
| App icon terpotong mask                              | Icon terlihat kecil              | Foreground safe zone 66%, uji di launcher                                         |
| EAS project belum ada                                | Build gagal                      | `eas init` dan isi projectId sebelum build                                        |
| Device tidak terdeteksi                              | `adb devices` kosong             | Aktifkan USB debugging, ganti kabel/port                                          |
| `better-sqlite3` gagal di CI                         | Native build error               | Node 22 + prebuilt; jangan Node 26                                                |
| `AppDatabase` type tidak cocok dengan better-sqlite3 | Typecheck test DB gagal          | Gunakan `BaseSQLiteDatabase<'sync', unknown, typeof schema>`; sesuaikan tipe test |

---

## 15. Handoff Akhir M0

Isi template:

```text
Milestone: M0 Foundation
Status: Done
Epic selesai: M0-E1..M0-E7
Test: npm run check (6 suite, 14 test), expo-doctor 21/21, Maestro smoke pass
Device: Emulator Pixel_7 sdk_gphone16k_x86_64, Android 17
Build ID: 641bf842-7b25-4521-8866-f964c4f704bc
Drizzle: stable 0.45.4, migration + seed sukses di device
Yang belum: device matrix fisik (M5), snapshot stub device proof (M4)
Risiko: device fisik belum diuji; CI sudah hijau
Next: M1-E1
```

---

## 16. Yang Tidak Boleh Dilakukan di M0

- Membuat tabel P0 di luar 3 tabel M0.
- Mengimplementasikan onboarding, PIN, produk, kasir, laporan.
- Menambah dependency di luar daftar tanpa ADR.
- Memakai `drizzle-kit push`.
- Mengedit migration yang sudah dibuat.
- Menaruh SQL atau Drizzle di komponen/route.
- Menaruh hex di komponen.
- Memakai `Alert.alert` untuk konfirmasi utama.
- Memakai emoji sebagai ikon.
- Menambah font kustom.
- Membuat folder `ios/` atau `android/` secara manual.
- Mengaktifkan telemetry atau network call untuk fitur inti.
- Menandai M0 Done tanpa preview APK dan CI hijau.

# AGENTS.md — RAVIKA POS

Offline-first Android POS for Indonesian UMKM. Expo + SQLite, single owner, single device. MVP is **P0 only**.

## Read first

Sources of truth, in order:

1. `docs/PRD.md` — behavior, scope, business rules, acceptance criteria.
2. `docs/ARCHITECTURE.md` — stack, folder structure, data rules.
3. `docs/DESIGN_SYSTEM.md` — colors, typography, components.
4. `docs/ROADMAP.md` — execution order and exit gates.

If docs conflict with config/scripts, trust config/scripts and flag the drift. Do not implement P1/P2/P3 before v1.0. Salon/F&B are P2.

## Current state

- Expo SDK **57**, React Native **0.86.3**, React **19.2.3**, Expo Router, Uniwind + Tailwind 4.
- M0 Foundation implemented: app shell, 5 tabs, SQLite + Drizzle, design tokens, base UI, `/dev/ui`, Jest, CI, brand assets.
- M1 Catalog & Inventory implemented on `feat/m1-catalog-inventory`: full 12-table P0 schema + relations/indexes/constraints, onboarding 3 langkah, profil, PIN PBKDF2 + lock/cooldown, kategori, produk, stok awal/adjustment, ledger, stok kritis, nilai stok, settings, reset data.
- M1 Done: 22 suites / 107 tests, `npm run check`, `expo-doctor` 21/21, Android export, CI run 47238184830 green.
- M1 device gate: release APK 0.2.0 (versionCode 2, `allowBackup=false`) on Pixel_7 Android 17; Maestro onboarding/product/pin/filter/settings/smoke + reset flows passed; dark mode and font scale 1.3 checked. PR #1 merged to `main` (`1b2a4a8`).
- M2 POS & Returns implemented on `feat/m2-pos-returns`: POS grid/search/category/favorite, cart with decimal qty and transaction discount, cash keypad + QRIS/transfer, atomic checkout, stock ledger sale/return, receipt PNG/text, transaction history/detail, partial/full/repeated returns with exact last refund, and M2 Maestro flows.
- M2 verification: 40 suites / 181 tests, `npm run check`, `expo-doctor` 21/21, Android export. Maestro M2: 10 flows passed on emulator Android 16/API 36; PNG share sheet, dark mode, and font scale 1.3 checked.
- Installed: SQLite, Drizzle, Zustand, TanStack Query, Zod, RHF, Jest, ESLint, EAS config.
- Package manager is **npm** (`package-lock.json`, no `bun.lock`). Do not use bun/yarn/pnpm.
- Target Node.js **22.13+**. `.nvmrc` is 22. `~/.local/bin/node` can shadow nvm; prepend the nvm bin path when Node 22 is required.
- M3 Finance & Reports implemented on `main` after `feat/m3-finance-reports`: expense CRUD/categories/date lock, daily close snapshot/reclose/stale/recap share, 5 reports, dashboard, async read models, index migration.
- M3 verification: 49 suite / 223 test, `npm run check`, `expo-doctor` 21/21, Android export. Maestro M3: 9 flows passed on emulator Android 16/API 36. Laporan 100k 1,6 dtk (manual `RUN_REPORT_PERF=1`). Release APK 0.4.0 (`versionCode` 4); dark mode and font scale 1.3 checked.
- Current milestone: **M3 Done**. Next: **M4 Backup & Reliability**. Device matrix fisik tetap di M5.

## Commands

```bash
npm ci                       # install from lockfile
npx expo install <package>   # Expo/RN/native packages — resolves SDK 57 versions
npm install <package>        # pure-JS packages only
npx expo start               # dev server
npx expo start --android     # Android
npm run lint                 # expo lint
npm run typecheck            # tsc --noEmit
npm test                     # Jest node + native projects
npm run check                # lint + typecheck + db:check + test
npx expo-doctor              # dependency/config health
npx expo install --fix       # fix incompatible Expo package versions
```

- `npm run check` is the local gate. CI runs the same checks.
- EAS: `npx eas-cli@latest <command>`. No bare `eas`.
- No iOS/web target in P0.

## Expo 57 rule

Do not trust memory for Expo/RN APIs. Check the installed major version (`expo@57`) and fetch:

- <https://docs.expo.dev/versions/v57.0.0/>
- <https://docs.expo.dev/llms.txt>

Expo Go only has bundled native modules. A new library with native code needs a development build. `ios/` and `android/` do not exist; this is Continuous Native Generation — never create or edit them by hand.

## Architecture rules

- Routes live only in `src/app/`. Every file there is a route; keep components/hooks/utils outside.
- Planned feature-first layout: `src/features/*`, `src/db`, `src/ui`, `src/core`. Follow `docs/ARCHITECTURE.md`.
- Data flow: screen → hook → service → repository → SQLite. **No SQL or Drizzle in components/routes.**
- State: Zustand for cart/session/UI; TanStack Query for database reads. SQLite is the source of truth.
- Money is **integer rupiah**; qty is **integer milli** (1/1000). No floats for money/qty.
- IDs are UUID v4. Timestamps are ISO UTC; `business_date` is local `YYYY-MM-DD`.
- Transactions are immutable; corrections go through returns.
- Migrations: `npx drizzle-kit generate`; never `drizzle-kit push` on the app database.
- Drizzle Expo driver is synchronous. Do not use it for heavy reports; use async `db.$client` read models.
- Never `await` inside a `db.transaction` callback.
- Backup/restore is P0-critical. Do not defer or simplify it.
- `Result` for expected business failures; exceptions for bugs. See `docs/ARCHITECTURE.md`.
- M2 has no schema migration. `applySaleStock`/`applyReturnStock` are the only `sales → inventory` contract; they run inside the caller transaction.
- M3 schema version is 5. `0004_m3_finance_indexes.sql` is index-only; no table/column changes.
- Reports/dashboard read models are async `db.$client` in `src/db/read-models/*`; CRUD/close stay on Drizzle sync. Do not use sync Drizzle for heavy report aggregates.
- Close stale is per `business_date` from transaction/return/expense timestamps after `closed_at`; never use global `last_write_at`.
- Expense `business_date` is locked once either the old or new date has a close snapshot, but amount/category/method/note remain editable and make the close stale.
- Expected cash negative returns `CLOSE_EXPECTED_NEGATIVE`; do not clamp to 0.
- Cart lives in `src/stores/cart-store.ts` (Zustand, in-memory). Reset data must clear it; force close drops it.
- Checkout and return are atomic. UI guards double submit with a ref plus disabled button; services do not add idempotency columns.
- Receipts capture at width 720 via `react-native-view-shot`; text share uses `Share.share`. Never show cost on receipts.

## Scope guard

- Implement P0 only, in `M0 → M6` order. Current = M3 Done.
- Do not add P1/P2/P3 features, salon/F&B, printer, camera, cloud, QRIS gateway, multi-user, or multi-outlet during MVP.
- P0 freeze started after M2 and M3 is complete. Any scope change requires a docs update and approval.
- Drizzle stable `0.45.4` is installed and migrations pass locally. Runtime confirmation on device is part of the M0 gate; if it fails, use ADR-015 fallback and record the decision.
- Do not add a dependency, color, font, or UI pattern without updating the relevant doc/ADR.

## UI rules

- Visual direction: **Swiss Retail**. Primary `#0066EE`, white surfaces, black text, canvas `#F7F9FC`.
- System font only. Four weights: 400/500/600/700.
- Touch targets ≥44dp; primary controls 48dp.
- Tokens live in `src/global.css`; never hardcode hex in components.
- Light **and dark mode** are P0. Receipts stay white/black regardless of theme.
- Primary button uses white text. Never black text on `#0066EE`.
- Numbers use tabular figures and right-align in tables.
- Icons: Lucide, 24px, stroke 2. No emoji.
- Logo: full-color on light backgrounds; white variant on dark/primary. Do not recolor, stretch, rotate, or add shadow.
- `assets/logo.png` has large transparent padding; use the trimmed variants from `M0-E7`.
- M2 `Sheet` memakai RN `Modal` slide (bukan `BottomSheetModal`): Gorhom gagal present di Android 16/17. API/visual contract tetap.
- M2 routes: `/transaksi`, `/transaksi/[id]`, `/transaksi/[id]/retur`, `/kasir/struk/[id]`, `/retur/[id]/struk`. Routes only re-export screens.

## Repo gotchas

- Keep `withUniwindConfig` as the **outermost** Metro wrapper.
- `global.css` is imported in `src/app/_layout.tsx`; keep it there, not in route components.
- Uniwind typing file `src/uniwind-types.d.ts` is generated by Metro. `src/types/uniwind.d.ts` and `src/types/css.d.ts` keep CI typecheck working without generated files.
- Drizzle is wired: Metro has `sql` in `sourceExts`, Babel has `inline-import` for `.sql`. Never break the Uniwind wrapper.
- `app.config.ts` is the source of Expo config. `app.json` was removed. Package `com.ravika.pos`, scheme `ravikapos`, version `0.1.0`.
- Do not add native directories. Configure native behavior in `app.config.ts` and config plugins.
- No network calls for P0 features. No telemetry.
- `android.allowBackup` WAJIB `false`. Jangan biarkan Android cloud backup melewati alur restore M4.
- Seed default expense categories hanya saat instalasi baru. Jangan reseed existing install.
- Tests: Jest node project `tests/**/*.node.test.ts`, native project `src/**/*.test.tsx`. RNTL 14 `render` is async. `better-sqlite3` is test-only.
- `.npmrc` sets `legacy-peer-deps` because upstream `jest-expo` and `react-native` peer ranges differ. Do not use it to add unneeded dependencies.
- EAS project ID lives in `app.config.ts` `extra.eas.projectId`.

## Verification

Before declaring any task done, run:

```bash
npm run check
npx expo-doctor
```

For UI work, check light/dark and font scale 1.3 on an Android device/emulator. For schema/query/error/token changes, update the matching docs.

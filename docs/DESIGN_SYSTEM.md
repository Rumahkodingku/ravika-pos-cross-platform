---
Nama Dokumen: "DESIGN SYSTEM — RAVIKA POS"
Versi Dokumen: "1.0"
Status: "Approved — siap implementasi MVP"
Tanggal: "3 Desember 2026"
Dokumen Produk: "docs/PRD.md v1.0"
Dokumen Teknis: "docs/ARCHITECTURE.md v1.0"
Platform: "Android"
Arah Visual: "Swiss Retail / Clean Utility"
Primary: "#0066EE"
Tipografi: "System font / Roboto"
Density: "Comfortable"
Dark Mode: "P0"
---

# DESIGN SYSTEM — RAVIKA POS

Dokumen ini adalah sumber kebenaran visual untuk RAVIKA POS. Implementasi UI tidak boleh memakai warna, ukuran, radius, atau pola komponen yang tidak tercatat di sini tanpa pembaruan dokumen.

| Field               | Nilai                            |
| ------------------- | -------------------------------- |
| Nama Produk         | RAVIKA POS                       |
| Versi Design System | 1.0                              |
| Status              | Approved — siap implementasi MVP |
| Tanggal             | 3 Desember 2026                  |
| Dokumen Produk      | `docs/PRD.md` v1.0               |
| Dokumen Teknis      | `docs/ARCHITECTURE.md` v1.0      |
| Platform            | Android                          |
| Arah Visual         | Swiss Retail / Clean Utility     |
| Primary             | `#0066EE`                        |
| Putih               | `#FFFFFF`                        |
| Hitam               | `#000000`                        |
| Tipografi           | System font / Roboto             |
| Density             | Comfortable                      |
| Dark Mode           | P0                               |
| Component Catalog   | In-app `/dev/ui` + dokumen ini   |

---

## Daftar Isi

| Bagian | Judul                    | Isi                                           |
| ------ | ------------------------ | --------------------------------------------- |
| 0      | Cara Membaca Dokumen     | Kata kunci, aturan AI agent, urutan baca      |
| 1      | Brand Foundation         | Arah visual, logo, voice, prinsip             |
| 2      | Color System             | Palet light/dark, semantic, rasio, kontras    |
| 3      | Typography               | Font, skala, aturan angka                     |
| 4      | Layout                   | Grid, spacing, density, safe area, pola layar |
| 5      | Shape, Border, Elevation | Radius, border, shadow                        |
| 6      | Iconography              | Lucide, ukuran, aturan                        |
| 7      | Components               | Anatomi, varian, state, aksesibilitas         |
| 8      | Motion                   | Durasi, easing, reduced motion                |
| 9      | Accessibility            | Kontras, touch, screen reader, font scale     |
| 10     | Content Guidelines       | Label, error, status, format angka            |
| 11     | Implementation           | Token Uniwind, TS token, gallery, test ID     |
| 12     | Governance               | Cara mengubah dan menambah komponen           |
| 13     | Checklists               | UI review, komponen baru, dark mode           |
| 14     | Open Items               | Logo turunan, app icon, splash, font          |
| 15     | Appendix                 | Token CSS, kontras, inventory, referensi      |

---

## 0. Cara Membaca Dokumen Ini

### 0.1 Kata Kunci Normatif

| Kata        | Arti              |
| ----------- | ----------------- |
| WAJIB       | Harus diikuti.    |
| TIDAK BOLEH | Dilarang.         |
| SEBAIKNYA   | Direkomendasikan. |
| BOLEH       | Opsional.         |

### 0.2 Aturan untuk AI Agent

1. Baca `docs/PRD.md`, `docs/ARCHITECTURE.md`, lalu dokumen ini.
2. Jangan memakai hex langsung di komponen. Gunakan token semantik.
3. Jangan menambah font, icon library, atau UI kit tanpa persetujuan.
4. Jangan membuat komponen baru jika komponen di Bagian 7 sudah cukup.
5. Semua komponen wajib mendukung light dan dark mode.
6. Semua tombol ikon wajib punya `accessibilityLabel`.
7. Semua touch target minimal 44dp.
8. Semua angka uang wajib tabular dan rata kanan di tabel.
9. Jangan memakai warna sebagai satu-satunya penanda status.
10. Jangan memakai emoji sebagai ikon.
11. Jangan memakai gradient sebagai background UI.
12. Jangan mengubah logo, warna logo, atau proporsi logo.
13. Setiap komponen baru wajib masuk `/dev/ui`.
14. Setiap penyimpangan wajib dicatat sebagai ADR desain.
15. Jika ragu, ikuti Swiss Retail: netral, jelas, tenang, cepat.

### 0.3 Urutan Baca Cepat

**Untuk AI agent yang membangun layar:**

1. Bagian 1.4 Prinsip.
2. Bagian 2 Color System.
3. Bagian 3 Typography.
4. Bagian 4 Layout.
5. Bagian 7 Components.
6. Bagian 9 Accessibility.
7. Bagian 11 Implementation.
8. Bagian 13 Checklists.

**Untuk manusia yang baru bergabung:**

1. Bagian 1 Brand.
2. Bagian 2–5 fondasi visual.
3. Bagian 6–8 komponen dan motion.
4. Bagian 9–10 aksesibilitas dan copy.
5. Bagian 11 implementasi.

---

## 1. Brand Foundation

### 1.1 Arah Visual

**Swiss Retail / Clean Utility.**

Kata kunci:

- bersih,
- tepercaya,
- cepat,
- tenang,
- praktis,
- high-contrast,
- netral dengan aksen biru,
- angka jelas,
- tanpa dekorasi berlebihan.

Yang dihindari:

- gradient dekoratif,
- glassmorphism,
- neumorphism,
- shadow tebal,
- sudut terlalu bulat,
- warna-warni tanpa makna,
- ilustrasi ramai,
- teks kecil,
- emoji sebagai ikon.

Alasan:

- Dipakai di toko dengan cahaya terang.
- Dipakai berjam-jam oleh pemilik.
- Banyak pengguna berusia 35–55 tahun.
- Perangkat target RAM 2GB.
- Fokus utama: kecepatan transaksi dan keterbacaan angka.

### 1.2 Logo

Aset yang tersedia:

```text
assets/logo.png
```

Fakta aset:

![Logo RAVIKA POS](../assets/logo.png)

| Properti           | Nilai                               |
| ------------------ | ----------------------------------- |
| Format             | PNG RGBA                            |
| Ukuran             | 1330 × 1182 px                      |
| Latar              | Transparan                          |
| Bentuk             | Mark abstrak “R/A” berbentuk ribbon |
| Warna              | Gradient cyan ke deep blue          |
| Perkiraan gradient | `#00A0F0` → `#0030C0`               |
| Brand primary      | `#0066EE`                           |

Logo adalah **brand signature**. Gradient hanya boleh muncul di aset logo, app icon, atau splash. Gradient TIDAK BOLEH dipakai sebagai background tombol, card, header, atau layar.

#### Varian Logo yang Wajib Tersedia

| Varian               | Kegunaan                                 | Status                         |
| -------------------- | ---------------------------------------- | ------------------------------ |
| `logo-mark-color`    | Header light, splash light, materi brand | Turunan dari `assets/logo.png` |
| `logo-mark-white`    | Dark mode, background primary, app icon  | Perlu dibuat                   |
| `logo-mark-black`    | Receipt, print, dokumen monokrom         | Perlu dibuat                   |
| `logo-lockup-light`  | Header light + wordmark                  | Perlu dibuat                   |
| `logo-lockup-dark`   | Header dark + wordmark                   | Perlu dibuat                   |
| `app-icon` 1024×1024 | Launcher Android                         | Perlu dibuat                   |
| `splash-light`       | Splash light                             | Perlu dibuat                   |
| `splash-dark`        | Splash dark                              | Perlu dibuat                   |

#### Aturan Logo

1. Gunakan logo full-color hanya di atas putih atau `#F7F9FC`.
2. Gunakan logo putih di atas hitam, `#121826`, atau `#0066EE`.
3. Jangan memakai logo full-color di atas hitam atau biru gelap. Bagian deep blue akan hilang.
4. Jangan mengubah warna, gradient, rotasi, atau proporsi.
5. Jangan menambah shadow, outline, glow, atau efek 3D.
6. Jangan menempatkan logo di atas foto atau pattern ramai.
7. Jangan memotong bagian ribbon.
8. Jangan memakai logo sebagai ikon tombol. Ikon UI memakai Lucide.
9. Jangan memakai logo di tab bar.
10. Jangan membuat logo baru dari teks tanpa persetujuan.

#### Clear Space

- Minimum clear space: 0.5 × tinggi mark.
- Contoh mark 32dp → clear space 16dp di semua sisi.
- Jangan menaruh teks atau border di dalam clear space.

#### Minimum Size

| Konteks           | Minimum                 |
| ----------------- | ----------------------- |
| Mark di header    | 24dp tinggi             |
| Mark di splash    | 64dp tinggi             |
| Lockup horizontal | 120dp lebar             |
| App icon          | 48dp tampilan           |
| Receipt           | 24dp tinggi, mono hitam |

#### Lockup Wordmark

Karena aset hanya berisi mark, lockup dibuat dari mark + teks:

```text
[mark 32dp]  RAVIKA POS
```

- Gap mark ke teks: 10dp.
- “RAVIKA”: weight 700, 18dp, hitam/putih.
- “POS”: weight 700, 18dp, primary/`#4D94FF` di dark.
- Jangan memakai wordmark di layar sempit di bawah 120dp.
- Untuk header, mark + nama usaha lebih penting daripada wordmark besar.

#### App Icon

Rekomendasi:

- Background: `#0066EE` solid.
- Mark: putih, centered, lebar 70% canvas.
- Sudut: biarkan launcher Android yang memotong.
- Jangan memakai gradient background.
- Jangan menaruh teks “RAVIKA POS” di app icon; tidak terbaca di ukuran kecil.

#### Splash

- Light: background `#FFFFFF`, mark full-color, wordmark hitam + POS biru.
- Dark: background `#000000`, mark putih, wordmark putih + POS `#4D94FF`.
- Jangan memakai gradient background.
- Jangan animasi splash yang menunda loading.

#### Catatan Aset

`assets/logo.png` memiliki transparent padding yang besar. Sebelum dipakai di UI kecil:

1. Trim transparent bounds.
2. Simpan mark yang sudah di-trim.
3. Tambahkan clear space secara eksplisit di layout.
4. Jangan memakai file mentah 1330×1182 langsung pada ukuran 24dp.

### 1.3 Voice dan Tone

Voice:

- jelas,
- tenang,
- langsung,
- membantu,
- bahasa Indonesia sehari-hari,
- tanpa jargon teknis.

Contoh:

| Konteks       | Pakai                                      | Hindari           |
| ------------- | ------------------------------------------ | ----------------- |
| Tombol simpan | “Simpan”                                   | “Submit”          |
| Batal         | “Batal”                                    | “Cancel”          |
| Pembayaran    | “Bayar”                                    | “Checkout”        |
| Struk         | “Bagikan Struk”                            | “Share”           |
| Retur         | “Retur”                                    | “Refund”          |
| Tutup buku    | “Tutup Buku”                               | “Closing”         |
| Stok          | “Stok Kritis”                              | “Low Stock”       |
| Error         | “Uang diterima kurang Rp5.000.”            | “Invalid payment” |
| Empty         | “Belum ada produk. Tambah produk pertama.” | “No data”         |

### 1.4 Prinsip Visual

1. **Neutral mendominasi.** 80% layar adalah putih, off-white, hitam, dan abu.
2. **Biru adalah aksi.** Primary hanya untuk tombol, seleksi, fokus, dan link.
3. **Hitam adalah data.** Teks, angka, total, dan judul memakai hitam.
4. **Border lebih penting daripada shadow.** UI terasa crisp dan ringan.
5. **Angka harus cepat dibaca.** Tabular, rata kanan, ukuran cukup.
6. **Satu layar, satu tugas utama.** Jangan bersaingkan terlalu banyak CTA.
7. **Sentuhan harus aman.** 44dp minimum, 48dp untuk kontrol utama.
8. **Status harus jelas.** Ikon + teks, bukan warna saja.
9. **Tidak ada dekorasi tanpa fungsi.**
10. **Konsisten lebih penting daripada kreatif.**

---

## 2. Color System

### 2.1 Warna Brand

| Token                  | Hex       | Peran                               |
| ---------------------- | --------- | ----------------------------------- |
| `brand-primary`        | `#0066EE` | Aksi, seleksi, fokus, link          |
| `brand-white`          | `#FFFFFF` | Surface, card, teks di atas primary |
| `brand-black`          | `#000000` | Teks utama, angka, brand            |
| `brand-gradient-start` | `#00A0F0` | Hanya aset logo                     |
| `brand-gradient-end`   | `#0030C0` | Hanya aset logo                     |

### 2.2 Primary Scale

| Token           | Hex           | Pemakaian           |
| --------------- | ------------- | ------------------- |
| primary-50      | `#EAF2FF`     | Background lembut   |
| primary-100     | `#D6E6FF`     | Hover/soft          |
| primary-200     | `#B3D1FF`     | Disabled fill       |
| primary-300     | `#80B3FF`     | Aksen halus         |
| primary-400     | `#4D94FF`     | Link/teks dark mode |
| **primary-500** | **`#0066EE`** | **Brand/action**    |
| primary-600     | `#0052BE`     | Pressed             |
| primary-700     | `#0047A3`     | Teks di soft blue   |
| primary-800     | `#003A85`     | Strong              |
| primary-900     | `#002E6A`     | Deep                |

### 2.3 Neutral Scale

| Token        | Hex       | Pemakaian          |
| ------------ | --------- | ------------------ |
| neutral-0    | `#FFFFFF` | Surface/card       |
| neutral-50   | `#F7F9FC` | Canvas light       |
| neutral-100  | `#F0F4F9` | Surface muted      |
| neutral-200  | `#E4EAF2` | Border             |
| neutral-300  | `#CBD5E1` | Border kuat        |
| neutral-400  | `#94A3B8` | Disabled           |
| neutral-500  | `#64748B` | Muted              |
| neutral-600  | `#475467` | Teks sekunder      |
| neutral-700  | `#334155` | Teks sekunder kuat |
| neutral-800  | `#1E293B` | Dark surface       |
| neutral-900  | `#0F172A` | Dark canvas        |
| neutral-1000 | `#000000` | Teks utama         |

### 2.4 Semantic Light Mode

| Peran   | Text      | Fill/Icon | Soft Background | Surface   |
| ------- | --------- | --------- | --------------- | --------- |
| Success | `#067647` | `#12B76A` | `#D1FADF`       | `#ECFDF3` |
| Warning | `#B54708` | `#F79009` | `#FEF0C7`       | `#FFFAEB` |
| Danger  | `#B42318` | `#D92D20` | `#FEE4E2`       | `#FEF3F2` |
| Info    | `#0047A3` | `#0066EE` | `#EAF2FF`       | `#F0F6FF` |

Aturan:

- Fill success/warning tidak boleh dipakai untuk teks kecil di atas putih.
- Gunakan kolom Text untuk teks.
- Gunakan Soft Background untuk badge/pill.
- Gunakan Fill/Icon untuk ikon, dot, atau progress.
- Danger fill `#D92D20` boleh dipakai untuk tombol danger dengan teks putih (4.83:1).
- Info memakai primary, tetapi teks info memakai `#0047A3` saat di atas soft blue.

### 2.5 Semantic Dark Mode

| Peran   | Text      | Fill/Icon | Soft Background |
| ------- | --------- | --------- | --------------- |
| Success | `#4ADE80` | `#22C55E` | `#0B2A1B`       |
| Warning | `#FBBF24` | `#F59E0B` | `#2A1F0A`       |
| Danger  | `#F87171` | `#D92D20` | `#2A1215`       |
| Info    | `#4D94FF` | `#0066EE` | `#0B1B33`       |

### 2.6 Semantic Token Mapping

| Token                                 | Light              | Dark               |
| ------------------------------------- | ------------------ | ------------------ |
| `--color-background`                  | `#F7F9FC`          | `#000000`          |
| `--color-surface`                     | `#FFFFFF`          | `#121826`          |
| `--color-surface-muted`               | `#F0F4F9`          | `#1C2536`          |
| `--color-border`                      | `#E4EAF2`          | `#2A3547`          |
| `--color-border-strong`               | `#CBD5E1`          | `#3B4A61`          |
| `--color-foreground`                  | `#000000`          | `#FFFFFF`          |
| `--color-foreground-secondary`        | `#475467`          | `#C7D2E3`          |
| `--color-foreground-muted`            | `#667085`          | `#94A3B8`          |
| `--color-foreground-disabled`         | `#98A2B3`          | `#64748B`          |
| `--color-primary`                     | `#0066EE`          | `#0066EE`          |
| `--color-primary-pressed`             | `#0052BE`          | `#0052BE`          |
| `--color-primary-text`                | `#0066EE`          | `#4D94FF`          |
| `--color-primary-soft`                | `#EAF2FF`          | `#0B1B33`          |
| `--color-primary-soft-foreground`     | `#0047A3`          | `#BFDBFE`          |
| `--color-primary-disabled-bg`         | `#B3D1FF`          | `#1C2536`          |
| `--color-primary-disabled-foreground` | `#0047A3`          | `#64748B`          |
| `--color-on-primary`                  | `#FFFFFF`          | `#FFFFFF`          |
| `--color-success`                     | `#067647`          | `#4ADE80`          |
| `--color-success-strong`              | `#12B76A`          | `#22C55E`          |
| `--color-success-soft`                | `#D1FADF`          | `#0B2A1B`          |
| `--color-warning`                     | `#B54708`          | `#FBBF24`          |
| `--color-warning-strong`              | `#F79009`          | `#F59E0B`          |
| `--color-warning-soft`                | `#FEF0C7`          | `#2A1F0A`          |
| `--color-danger`                      | `#B42318`          | `#F87171`          |
| `--color-danger-strong`               | `#D92D20`          | `#D92D20`          |
| `--color-danger-soft`                 | `#FEE4E2`          | `#2A1215`          |
| `--color-on-danger`                   | `#FFFFFF`          | `#FFFFFF`          |
| `--color-info`                        | `#0047A3`          | `#4D94FF`          |
| `--color-info-strong`                 | `#0066EE`          | `#0066EE`          |
| `--color-info-soft`                   | `#EAF2FF`          | `#0B1B33`          |
| `--color-overlay`                     | `rgba(0,0,0,0.48)` | `rgba(0,0,0,0.72)` |
| `--color-focus-ring`                  | `#0066EE`          | `#4D94FF`          |

### 2.7 Rasio Pemakaian Warna

```text
80% neutral   : background, surface, border, text
12% primary   : tombol, tab aktif, chip terpilih, link, focus
8% semantic   : success, warning, danger, info
```

Aturan:

- Biru TIDAK BOLEH menjadi background layar penuh.
- Biru TIDAK BOLEH menjadi body text.
- Hitam TIDAK BOLEH menjadi background card di light mode.
- Putih TIDAK BOLEH menjadi teks di atas surface putih.
- Semantic hanya untuk status, bukan dekorasi.
- Gradient hanya untuk logo, bukan UI.

### 2.8 Contrast Audit

| Pasangan               |   Rasio | Status   | Aturan                     |
| ---------------------- | ------: | -------- | -------------------------- |
| `#0066EE` di `#FFFFFF` |  5.08:1 | AA       | Teks/link aman             |
| `#FFFFFF` di `#0066EE` |  5.08:1 | AA       | Tombol primary             |
| `#000000` di `#0066EE` |  4.14:1 | AA large | Jangan teks kecil          |
| `#000000` di `#FFFFFF` |    21:1 | AAA      | Teks utama                 |
| `#475467` di `#F7F9FC` |  7.29:1 | AAA      | Teks sekunder              |
| `#667085` di `#F7F9FC` |  4.72:1 | AA       | Muted                      |
| `#667085` di `#F0F4F9` |  4.50:1 | AA batas | Pakai `#475467` untuk aman |
| `#4D94FF` di `#121826` |  5.91:1 | AA       | Link dark mode             |
| `#BFDBFE` di `#0B1B33` | 12.13:1 | AAA      | Info dark                  |
| `#067647` di `#D1FADF` |  5.00:1 | AA       | Success badge              |
| `#B54708` di `#FEF0C7` |  4.78:1 | AA       | Warning badge              |
| `#B42318` di `#FEE4E2` |  5.45:1 | AA       | Danger badge               |
| `#FFFFFF` di `#D92D20` |  4.83:1 | AA       | Danger button              |
| `#4ADE80` di `#0B2A1B` |  8.85:1 | AAA      | Success dark               |
| `#FBBF24` di `#2A1F0A` |  9.69:1 | AAA      | Warning dark               |
| `#F87171` di `#2A1215` |  6.35:1 | AA       | Danger dark                |

### 2.9 Aturan Kontras

1. Teks normal minimal 4.5:1.
2. Teks besar (>=24px atau >=19px bold) minimal 3:1.
3. Ikon fungsional minimal 3:1.
4. Border input minimal 3:1 terhadap surface.
5. Fokus minimal 3:1 terhadap background.
6. Jangan memakai `#667085` di `#F0F4F9` untuk teks panjang.
7. Jangan memakai fill success/warning sebagai teks.
8. Jangan memakai hitam di atas primary untuk label kecil.
9. Jangan memakai putih di atas `#4D94FF`; kontras hanya 3:1.
10. Untuk dark mode, tombol primary tetap `#0066EE` + putih.

---

## 3. Typography

### 3.1 Font

**System font / Roboto.**

Alasan:

- Tanpa font asset.
- Cold start lebih cepat.
- Familiar untuk pengguna Android.
- Roboto mendukung angka yang jelas.
- Tidak ada font loading yang menunda render.

Aturan:

- Gunakan `fontVariant: ['tabular-nums']` untuk semua angka uang dan qty.
- Jangan menambah font kustom di P0.
- Jika nanti pindah ke Inter, ukuran dan weight tetap mengikuti skala ini.
- Jangan memakai lebih dari 4 weight: 400, 500, 600, 700.
- Jangan memakai weight 300 atau 800.

### 3.2 Type Scale

| Token            | Size/Line | Weight | Pemakaian                        |
| ---------------- | --------- | ------ | -------------------------------- |
| `display`        | 32/40     | 700    | Total pembayaran, angka utama    |
| `h1`             | 24/32     | 700    | Judul layar                      |
| `h2`             | 20/28     | 600    | Judul section                    |
| `h3`             | 18/24     | 600    | Judul card                       |
| `body`           | 16/24     | 400    | Teks utama                       |
| `body-strong`    | 16/24     | 600    | Label tombol                     |
| `body-sm`        | 14/20     | 400    | Teks sekunder                    |
| `caption`        | 12/16     | 500    | Metadata                         |
| `overline`       | 12/16     | 600    | Label tabel, +0.5 letter spacing |
| `amount-lg`      | 28/36     | 700    | Total                            |
| `amount-md`      | 20/28     | 700    | Subtotal, cart line              |
| `amount-sm`      | 16/24     | 600    | Harga produk                     |
| `receipt`        | 14/20     | 400    | Struk                            |
| `receipt-strong` | 14/20     | 700    | Total struk                      |

### 3.3 Aturan Angka

- Semua angka uang memakai `fontVariant: ['tabular-nums']`.
- Angka di tabel dan ringkasan rata kanan.
- Nama produk dan label rata kiri.
- Jangan memakai angka desimal untuk rupiah.
- Format: `Rp15.000`, bukan `Rp 15.000,00`.
- Selisih kas negatif: `-Rp5.000`.
- Qty: `0,5 kg`, bukan `0.5kg`.
- Persen: `10%`.
- Tanggal: `03 Des 2026`.
- Waktu: `14:05`.
- Jangan memakai `toFixed` untuk uang.

### 3.4 Aturan Teks

- Minimal body 16 untuk teks utama.
- Minimal 12 untuk metadata; jangan lebih kecil.
- Jangan memakai ALL CAPS kecuali overline.
- Jangan memakai placeholder sebagai label.
- Line height body 1.5.
- Line height heading 1.25.
- Maksimal 2 baris untuk nama produk di card.
- Gunakan ellipsis untuk nama panjang, tetapi sediakan akses ke nama lengkap.

---

## 4. Layout

### 4.1 Prinsip Layout

- Mobile-first, portrait.
- Satu kolom untuk form.
- Dua kolom untuk grid produk.
- Aksi utama di thumb zone bawah.
- Sticky action bar untuk total dan bayar.
- Safe area wajib.
- Jangan menyembunyikan aksi utama di menu.

### 4.2 Spacing Scale

```text
4, 8, 12, 16, 20, 24, 32, 40, 48, 64
```

| Kebutuhan            | Nilai          |
| -------------------- | -------------- |
| Screen padding       | 16             |
| Section gap          | 24             |
| Card padding         | 16             |
| Card gap             | 12             |
| Button gap           | 8              |
| List row padding     | 12–16          |
| Form field gap       | 16             |
| Touch target minimum | 44             |
| Kontrol utama        | 48             |
| Input uang besar     | 56             |
| Tab bar              | 64 + safe area |
| Bottom action bar    | 16 + safe area |

### 4.3 Grid

- Layar 360dp: 2 kolom, padding 16, gap 12 → card ±158dp.
- Layar 412dp: card ±184dp.
- Jangan 3 kolom di P0.
- Jangan horizontal scroll untuk konten utama.
- Tabel laporan memakai satu kolom penuh dengan angka rata kanan.
- Form memakai lebar penuh, bukan grid.

### 4.4 Density

**Comfortable.**

| Elemen              | Tinggi        |
| ------------------- | ------------- |
| Button sm           | 44            |
| Button md           | 48            |
| Button lg           | 56            |
| Input               | 48            |
| Search              | 48            |
| Currency input      | 56            |
| Qty stepper button  | 44            |
| Chip visual         | 36            |
| Chip touch          | 44            |
| Product card        | min 158 lebar |
| Cart line           | 72            |
| Payment method card | 72            |
| Tab bar             | 64            |
| Report row          | 48            |
| Dialog button       | 44            |
| PIN keypad          | 64            |

### 4.5 Safe Area

- Gunakan `react-native-safe-area-context`.
- Jangan memakai `SafeAreaView` bawaan React Native.
- Bottom action bar menambahkan bottom inset.
- Tab bar menambahkan bottom inset.
- Header menambahkan top inset.
- Sheet menambahkan bottom inset.
- Keyboard harus menyesuaikan bottom bar.

### 4.6 Pola Layar

#### Kasir

```text
┌─────────────────────────────┐
│ Logo  Nama Usaha   Status    │
│ [Search...................]  │
│ [Semua] [Kategori] [Favorit] │
│ ┌─────────┐  ┌─────────┐     │
│ │ Produk  │  │ Produk  │     │
│ └─────────┘  └─────────┘     │
│ ┌─────────┐  ┌─────────┐     │
│ │ Produk  │  │ Produk  │     │
│ └─────────┘  └─────────┘     │
│ ┌─────────────────────────┐  │
│ │ 3 item · Rp45.000 [Bayar]│ │
│ └─────────────────────────┘  │
└─────────────────────────────┘
```

- Cart dibuka sebagai bottom sheet.
- Payment dibuka sebagai bottom sheet.
- Tombol bayar selalu terlihat.
- Jangan memakai header besar yang mengurangi area produk.

#### Beranda

```text
Header: logo + nama usaha + tanggal
[Omzet] [Transaksi]
[Laba Kotor] [Kas]
Aksi cepat: Kasir | Produk | Pengeluaran | Tutup Buku
Stok kritis
Produk terlaris
Banner backup / tutup buku
```

- Summary card 2×2.
- Angka utama 28/36.
- Aksi cepat 4 tombol ikon+label.
- Stok kritis maksimal 5.

#### Laporan

```text
Filter tanggal
[Ringkasan] [Transaksi] [Produk] [Stok] [Pengeluaran]
Summary card
Tabel / daftar
Empty state
```

- Filter memakai chip atau segmented control.
- Angka rata kanan.
- Header tabel sticky.
- Jangan memakai chart di P0.

#### Tutup Buku

```text
Ringkasan kas
- Kas awal
- Penjualan tunai
- Pengeluaran tunai
- Refund tunai
Kas seharusnya
Input kas fisik (besar)
Card selisih
Catatan
[Simpan Tutup Buku]
```

- Input kas fisik 56dp, angka besar.
- Selisih memakai success/warning/danger + teks.
- Tombol simpan sticky bottom.

#### Form

```text
Header
Section card
Label + input + helper/error
Section card
Sticky save
```

- Label di atas.
- Helper/error di bawah.
- Jangan placeholder-only.
- Tombol simpan 48dp.
- Konfirmasi jika form kotor ditinggalkan.

#### PIN

```text
Judul
Dots
[1][2][3]
[4][5][6]
[7][8][9]
[ ][0][⌫]
Lupa PIN?
```

- Tombol 64dp.
- Dots 16dp.
- Tidak ada huruf.
- Cooldown 30 detik setelah 5 salah.

#### Onboarding

```text
Step 1/3
Judul
Deskripsi
Input
[Lanjut]
```

- Progress indicator sederhana.
- Tombol utama 48dp.
- Jangan memakai ilustrasi ramai.
- Bahasa Indonesia.

---

## 5. Shape, Border, Elevation

### 5.1 Radius

| Token         | Nilai | Pemakaian                |
| ------------- | ----- | ------------------------ |
| `radius-xs`   | 4     | Checkbox, badge kecil    |
| `radius-sm`   | 8     | Tag, input kecil         |
| `radius-md`   | 12    | Tombol, input, search    |
| `radius-lg`   | 16    | Card, product card       |
| `radius-xl`   | 24    | Bottom sheet             |
| `radius-full` | 999   | Chip, badge pill, avatar |

Aturan:

- Tombol utama memakai 12, bukan pill.
- Card memakai 16.
- Sheet memakai 24 di sudut atas.
- Jangan mencampur 8 dan 16 pada komponen yang sama.
- Jangan memakai radius 0 kecuali divider.

### 5.2 Border

| Token                | Nilai     | Pemakaian                  |
| -------------------- | --------- | -------------------------- |
| `border-width`       | 1px       | Default                    |
| `border-strong`      | 1px       | Input fokus, selected card |
| `border-width-focus` | 2px       | Focus ring                 |
| `border-color`       | `#E4EAF2` | Light                      |
| `border-color-dark`  | `#2A3547` | Dark                       |

Aturan:

- Card memakai border 1px, bukan shadow.
- Input fokus memakai border primary 2px.
- Jangan memakai border putih di atas putih.
- Jangan memakai border + shadow tebal bersamaan.

### 5.3 Elevation

| Token             | Pemakaian    | Shadow                     |
| ----------------- | ------------ | -------------------------- |
| `elevation-none`  | Card, list   | Tidak ada                  |
| `elevation-sheet` | Bottom sheet | `0 -8 24 rgba(0,0,0,0.12)` |
| `elevation-modal` | Dialog       | `0 8 24 rgba(0,0,0,0.16)`  |
| `elevation-toast` | Toast        | `0 4 16 rgba(0,0,0,0.12)`  |

Aturan:

- Card tidak memakai shadow.
- Sheet/modal boleh shadow.
- Dark mode shadow lebih pekat.
- Jangan memakai elevation untuk menandai status.
- Jangan memakai neumorphism.

---

## 6. Iconography

### 6.1 Library

**Lucide React Native.**

- Style: outline.
- Stroke: 2.
- Cap/join: round.
- Default size: 24.
- Jangan memakai emoji sebagai ikon.
- Jangan mencampur Lucide dengan icon set lain.

### 6.2 Ukuran

| Token     | Size | Pemakaian        |
| --------- | ---- | ---------------- |
| `icon-xs` | 16   | Inline metadata  |
| `icon-sm` | 20   | Input, badge     |
| `icon-md` | 24   | Default, tab bar |
| `icon-lg` | 28   | Header aksi      |
| `icon-xl` | 48   | Empty state      |

### 6.3 Warna Ikon

| Konteks         | Warna                  |
| --------------- | ---------------------- |
| Default         | `foreground-secondary` |
| Aktif           | `primary-text`         |
| Destruktif      | `danger`               |
| Success         | `success`              |
| Warning         | `warning`              |
| Di atas primary | `on-primary`           |
| Disabled        | `foreground-disabled`  |

### 6.4 Aturan Ikon

1. Icon-only button wajib `accessibilityLabel`.
2. Icon fungsional minimal 24dp; visual 20 boleh dengan hitSlop.
3. Jangan memakai ikon tanpa label untuk aksi destruktif.
4. Jangan memakai ikon sebagai satu-satunya penanda status.
5. Jangan memutar atau mengubah proporsi ikon.
6. Jangan memakai filled icon kecuali tab aktif jika nanti diputuskan.
7. Jangan memakai logo sebagai ikon UI.

### 6.5 Ikon Domain

| Kebutuhan   | Ikon Lucide           |
| ----------- | --------------------- |
| Beranda     | `LayoutDashboard`     |
| Kasir       | `ShoppingCart`        |
| Produk      | `Package`             |
| Laporan     | `BarChart3`           |
| Lainnya     | `MoreHorizontal`      |
| Cari        | `Search`              |
| Tambah      | `Plus`                |
| Kurang      | `Minus`               |
| Hapus       | `Trash2`              |
| Tunai       | `Banknote`            |
| QRIS        | `QrCode`              |
| Transfer    | `CreditCard`          |
| Retur       | `RotateCcw`           |
| Tutup buku  | `Lock` / `Calculator` |
| Stok kritis | `AlertTriangle`       |
| Sukses      | `CheckCircle2`        |
| Error       | `XCircle`             |
| Info        | `Info`                |
| Backup      | `Download`            |
| Restore     | `Upload`              |
| Share       | `Share2`              |
| PIN         | `ShieldCheck`         |

---

## 7. Components

### 7.1 Aturan Umum Komponen

1. Semua komponen presentational; tidak ada SQL atau service.
2. Semua komponen mendukung light/dark.
3. Semua komponen menerima `className` untuk layout tambahan.
4. Semua komponen interaktif menerima `testID`.
5. Semua komponen ikon menerima `accessibilityLabel`.
6. Semua state punya visual yang jelas.
7. Jangan memakai inline style untuk warna/typography.
8. Gunakan `Pressable`, bukan `TouchableOpacity` untuk kode baru.
9. Beri feedback pressed: background/opacity, bukan hanya warna teks.
10. Jangan memakai animasi yang menunda aksi.

### 7.1.1 Screen dan Header

**Screen**

- Background `background`.
- Safe area atas/bawah.
- Status bar light/dark sesuai tema.
- Konten utama memakai padding 16.
- Bottom action bar menambahkan safe area bawah.

**Header**

| Properti      | Nilai                    |
| ------------- | ------------------------ |
| Height        | 56 + top safe area       |
| Background    | `surface`                |
| Border bottom | 1px `border`             |
| Title         | 20/28, 600, `foreground` |
| Back button   | 44, icon 24              |
| Action button | 44, icon 24              |
| Shadow        | none                     |

Aturan:

- Header tidak memakai shadow.
- Judul satu baris; truncate dengan akses penuh.
- Aksi maksimal 2 di kanan.
- Logo hanya di Beranda/Kasir jika ruang cukup.
- Jangan menaruh search di header; gunakan SearchInput di body.

### 7.2 Button

Anatomi:

```text
[icon?] Label [icon?]
```

| Properti        | Nilai                   |
| --------------- | ----------------------- |
| Height sm/md/lg | 44 / 48 / 56            |
| Padding x       | 16 / 20 / 24            |
| Radius          | 12                      |
| Font            | body-strong, 16/24, 600 |
| Gap icon        | 8                       |
| Icon size       | 20                      |

Varian:

| Varian    | Background            | Text                          | Border   |
| --------- | --------------------- | ----------------------------- | -------- |
| Primary   | `primary`             | `on-primary`                  | none     |
| Secondary | `surface`             | `foreground`                  | `border` |
| Ghost     | transparent           | `primary-text`                | none     |
| Danger    | `danger-strong`       | `on-danger`                   | none     |
| Disabled  | `primary-disabled-bg` | `primary-disabled-foreground` | none     |

State:

- default,
- pressed,
- focused,
- disabled,
- loading.

Aturan:

- Satu layar hanya satu primary button utama.
- Tombol destruktif memakai danger, bukan primary.
- Loading menampilkan spinner dan menonaktifkan tombol.
- Jangan memakai teks hitam di primary button.

### 7.3 IconButton

| Properti    | Nilai                                    |
| ----------- | ---------------------------------------- |
| Size        | 44                                       |
| Visual icon | 24                                       |
| Radius      | 12                                       |
| HitSlop     | 8                                        |
| Background  | transparent / surface-muted saat pressed |

Aturan:

- Wajib `accessibilityLabel`.
- Jangan memakai icon-only untuk aksi utama form.
- Jangan memakai icon-only untuk “Hapus” tanpa konfirmasi.

### 7.4 Input

Anatomi:

```text
Label
[ leading?  value  trailing? ]
Helper / Error
```

| Properti   | Nilai                   |
| ---------- | ----------------------- |
| Height     | 48                      |
| Radius     | 12                      |
| Padding x  | 12                      |
| Background | `surface`               |
| Border     | 1px `border`            |
| Focus      | 2px `focus-ring`        |
| Error      | 1px `danger`            |
| Label      | body-sm 14/20, 500      |
| Helper     | caption 12/16           |
| Error text | caption 12/16, `danger` |

Aturan:

- Label selalu di atas.
- Placeholder hanya contoh, bukan label.
- Error di bawah field.
- Jangan memakai border merah saja; sertakan teks.
- Keyboard type sesuai field.
- `textContentType` jika relevan.

### 7.5 SearchInput

| Properti   | Nilai          |
| ---------- | -------------- |
| Height     | 48             |
| Radius     | 12             |
| Icon kiri  | Search 20      |
| Clear      | X 20, 44 touch |
| Background | `surface`      |
| Border     | `border`       |
| Debounce   | 200 ms         |

Aturan:

- Placeholder: “Cari produk atau SKU”.
- Clear button muncul saat ada teks.
- Jangan search di setiap keystroke tanpa debounce.
- Hasil kosong memakai EmptyState.

### 7.6 CurrencyInput

| Properti   | Nilai                         |
| ---------- | ----------------------------- |
| Height     | 56                            |
| Radius     | 12                            |
| Font       | amount-lg 28/36, 700, tabular |
| Prefix     | `Rp` 16/24, 600               |
| Alignment  | kanan                         |
| Background | `surface`                     |
| Border     | `border`                      |

Aturan:

- Hanya angka.
- Tidak menerima desimal.
- Tidak menerima negatif.
- Nilai kosong valid hanya jika field opsional.
- Tampilkan format ribuan saat blur.
- Screen reader membaca “Rp…” lengkap.

### 7.7 QuantityStepper

| Properti          | Nilai               |
| ----------------- | ------------------- |
| Tombol            | 44                  |
| Value             | 20/28, 700, tabular |
| Gap               | 8                   |
| Radius            | 12                  |
| Background tombol | `surface-muted`     |
| Pressed           | `primary-soft`      |

Aturan:

- Tombol minus disabled saat qty minimum.
- Tombol plus disabled saat stok habis? Tidak; stok boleh minus. Tetap aktif dengan warning.
- Input qty manual menerima koma/titik.
- Maksimal 3 desimal.
- Tampilkan satuan di samping.

### 7.8 Select

- Height 48.
- Label di atas.
- Chevron 20 di kanan.
- Tap membuka bottom sheet pilihan.
- Jangan memakai picker native yang tidak konsisten.
- Pilihan aktif memakai check + primary.

### 7.9 Checkbox dan SwitchRow

- Checkbox 24, touch 44.
- Switch memakai `Switch` native dengan track primary.
- Label di kiri, kontrol di kanan.
- Helper text di bawah.
- Jangan memakai switch untuk aksi destruktif.

### 7.10 Card

| Properti   | Nilai        |
| ---------- | ------------ |
| Radius     | 16           |
| Padding    | 16           |
| Background | `surface`    |
| Border     | 1px `border` |
| Shadow     | none         |

Aturan:

- Card bukan tombol kecuali seluruh card pressable.
- Jika pressable, beri feedback pressed.
- Jangan menaruh terlalu banyak CTA di card.
- Card summary memakai label kecil + angka besar.

### 7.11 ListItem

| Properti   | Nilai        |
| ---------- | ------------ |
| Height     | 48–72        |
| Padding x  | 16           |
| Gap icon   | 12           |
| Divider    | 1px `border` |
| Background | `surface`    |

Anatomi:

```text
[icon?]  Title                 [value/chevron]
         Subtitle
```

- Title 16/24 500.
- Subtitle 14/20 muted.
- Value 16/24 600 tabular.

### 7.12 Badge

| Properti  | Nilai              |
| --------- | ------------------ |
| Height    | 24                 |
| Padding x | 8                  |
| Radius    | full               |
| Font      | caption 12/16, 600 |
| Icon      | 14                 |

Varian:

- neutral: `surface-muted` + `foreground-secondary`
- success: `success-soft` + `success`
- warning: `warning-soft` + `warning`
- danger: `danger-soft` + `danger`
- info: `info-soft` + `info`

Aturan:

- Badge statis, bukan tombol.
- Jangan memakai badge untuk aksi.
- Selalu teks + ikon untuk status kritis.

### 7.13 Chip

| Properti      | Nilai                                         |
| ------------- | --------------------------------------------- |
| Visual height | 36                                            |
| Touch         | 44                                            |
| Padding x     | 12                                            |
| Radius        | full                                          |
| Font          | body-sm 14/20, 500                            |
| Selected      | `primary` + `on-primary`                      |
| Unselected    | `surface` + `border` + `foreground-secondary` |

Aturan:

- Chip untuk filter, bukan status.
- Chip terpilih memakai biru.
- Jangan memakai chip untuk aksi destruktif.
- Label harus satu baris; truncate dengan akses penuh.

### 7.14 ProductCard

```text
┌──────────────────┐
│ Nama Produk   ★  │
│ SKU / kategori   │
│ Rp15.000         │
│ [Stok 8]         │
└──────────────────┘
```

| Properti   | Nilai                   |
| ---------- | ----------------------- |
| Min width  | 158                     |
| Padding    | 16                      |
| Radius     | 16                      |
| Background | `surface`               |
| Border     | 1px `border`            |
| Pressed    | `primary-soft`          |
| Name       | 14/20, 600, max 2 lines |
| Price      | 16/24, 700, tabular     |
| Stock      | caption 12/16           |

Aturan:

- Seluruh card pressable.
- Favorit memakai star kecil, bukan badge besar.
- Stok kritis memakai warning/danger + teks.
- Jangan menampilkan harga modal.
- Jangan menampilkan foto produk P0.

### 7.15 CartLine

| Properti    | Nilai                         |
| ----------- | ----------------------------- |
| Height      | 72                            |
| Padding     | 12–16                         |
| Name        | 14/20, 600                    |
| Qty stepper | 44                            |
| Line total  | 16/24, 700, tabular           |
| Delete      | icon 20 + label aksesibilitas |

Aturan:

- Hapus item memakai tombol eksplisit, bukan swipe-only.
- Qty 0 menghapus item dengan konfirmasi? Tidak; qty 0 tidak valid.
- Tampilkan satuan.
- Jangan menampilkan diskon per item (tidak ada di P0).

### 7.16 CartSummaryBar

| Properti   | Nilai               |
| ---------- | ------------------- |
| Height     | min 72              |
| Padding    | 16                  |
| Background | `surface`           |
| Border top | 1px `border`        |
| Total      | 28/36, 700, tabular |
| Button     | 48 primary          |

Aturan:

- Sticky di bawah.
- Menampilkan jumlah item + total.
- Tombol bayar disabled jika keranjang kosong.
- Safe area bottom.

### 7.17 PaymentMethodCard

| Properti | Nilai                                     |
| -------- | ----------------------------------------- |
| Height   | 72                                        |
| Radius   | 12                                        |
| Border   | 1px `border`                              |
| Selected | 2px `primary` + `primary-soft` background |
| Icon     | 24                                        |
| Label    | 16/24, 600                                |
| Check    | 20 primary                                |

Pilihan:

- Tunai.
- QRIS.
- Transfer.

Aturan:

- Hanya satu terpilih.
- Tunai menampilkan input uang diterima.
- Non-tunai menampilkan konfirmasi lunas.
- Jangan menampilkan QR code di P0.

### 7.18 CashKeypad

- Grid 3×4.
- Tombol 56–64.
- Angka 24/32, 600.
- Backspace 24.
- Quick amount chips: uang pas, 50.000, 100.000.
- Tidak ada tombol “=” atau operasi matematika.
- Haptic feedback P1.

### 7.19 Sheet

| Properti    | Nilai                              |
| ----------- | ---------------------------------- |
| Radius atas | 24                                 |
| Handle      | 32×4, radius full, `border-strong` |
| Padding     | 16–20                              |
| Background  | `surface`                          |
| Overlay     | `overlay`                          |
| Max height  | 90%                                |

Aturan:

- Keyboard aware.
- Drag handle terlihat.
- Aksi utama di bawah.
- Jangan menaruh form panjang tanpa scroll.
- Tutup dengan backdrop atau tombol batal.

### 7.20 Dialog

| Properti    | Nilai      |
| ----------- | ---------- |
| Max width   | 320        |
| Radius      | 16         |
| Padding     | 20         |
| Title       | 18/24, 600 |
| Body        | 14/20      |
| Buttons     | 44–48      |
| Destructive | danger     |

Aturan:

- Maksimal 2 tombol.
- Tombol destruktif di kanan.
- Jangan memakai dialog untuk form panjang.
- Jangan memakai `Alert.alert` mentah.

### 7.21 Toast

| Properti   | Nilai                     |
| ---------- | ------------------------- |
| Min height | 48                        |
| Radius     | 12                        |
| Padding    | 12–16                     |
| Icon       | 20                        |
| Text       | 14/20                     |
| Duration   | 4 detik                   |
| Position   | bottom di atas action bar |

Varian:

- success,
- error,
- warning,
- info.

Aturan:

- Jangan toast untuk error form field; gunakan inline.
- Jangan toast untuk setiap perubahan qty.
- Toast error menyertakan langkah berikutnya.

### 7.22 EmptyState

| Properti | Nilai        |
| -------- | ------------ |
| Icon     | 48, muted    |
| Title    | 18/24, 600   |
| Body     | 14/20, muted |
| Action   | 44–48        |

Aturan:

- Selalu ada aksi berikutnya.
- Jangan hanya teks “Tidak ada data”.
- Gunakan ikon Lucide, bukan ilustrasi ramai.

### 7.23 ErrorState

- Icon danger 48.
- Title “Gagal memuat data”.
- Body singkat.
- Tombol “Coba Lagi”.
- Jangan menampilkan stack trace atau SQL.

### 7.24 Skeleton

- Background `surface-muted`.
- Radius mengikuti konten.
- Tanpa shimmer berat; gunakan static atau pulse halus.
- Jangan skeleton untuk tombol submit; gunakan spinner.

### 7.25 ReportRow

| Properti | Nilai                      |
| -------- | -------------------------- |
| Height   | 48                         |
| Header   | 40                         |
| Font     | body-sm 14/20              |
| Number   | 14/20, 600, tabular, right |
| Divider  | 1px `border`               |

Aturan:

- Header overline 12/16, 600, muted.
- Angka rata kanan.
- Baris total memakai background `surface-muted` dan weight 700.
- Jangan memakai zebra stripe yang kuat.

### 7.26 Receipt

| Properti   | Nilai                |
| ---------- | -------------------- |
| Background | `#FFFFFF`            |
| Text       | `#000000`            |
| Font       | 14/20                |
| Total      | 14/20, 700           |
| Divider    | dashed 1px `#CBD5E1` |
| Width PNG  | 720 px               |
| Padding    | 24 px                |

Aturan:

- Receipt selalu light, tidak mengikuti dark mode.
- Tanpa harga modal.
- Logo mono hitam atau full-color? Gunakan mono hitam untuk konsistensi cetak.
- Nomor transaksi dan tanggal jelas.
- Footer dari profil usaha.

### 7.27 PinKeypad

| Properti          | Nilai           |
| ----------------- | --------------- |
| Tombol            | 64              |
| Angka             | 24/32, 600      |
| Dots              | 16              |
| Gap               | 12              |
| Background tombol | `surface-muted` |
| Pressed           | `primary-soft`  |

Aturan:

- Tanpa huruf.
- Backspace 24.
- “Lupa PIN?” sebagai link.
- Cooldown 30 detik ditampilkan jelas.

### 7.28 M3 Finance Components

| Komponen | Aturan |
| --- | --- |
| `DatePickerSheet` | Kalender internal, single/range, disable future, tombol Terapkan/Batal. Padding layar 16. |
| `DateRangeChips` | Hari ini, 7 hari, Bulan ini, Custom. Custom membuka DatePickerSheet. |
| `DashboardMetricCard` | Label caption muted, nilai amount-md tabular, ikon 18, padding 16, gap 8. |
| `ExpenseRow` | Tanggal, kategori, catatan 1 baris, badge metode, nominal kanan. Min height 72. |
| `CloseSummary` | Baris komponen kas, angka rata kanan, total bold, padding 16. |
| `CloseRecapDocument` | Putih/hitam, padding 24, lebar PNG 720, tetap putih di dark mode. |
| `HppWarning` | Card warning-soft, ikon 20, gap 12, padding 16. |
| `ReportRow` | Label/value, nilai tabular kanan, divider 1px, total bold. |

Aturan M3:

- Layar laporan memakai padding 16 dan gap 12–16.
- Filter dan kartu ringkasan tidak menempel pada list; beri padding 16 dan gap 12.
- Tombol kas fisik dan simpan minimal 48; input kas fisik 56.
- Jangan memakai margin negatif untuk merapatkan komponen.

### 7.29 State Matrix

| Komponen          | Default | Pressed | Focused | Disabled | Loading | Error | Selected |
| ----------------- | ------- | ------- | ------- | -------- | ------- | ----- | -------- |
| Button            | ya      | ya      | ya      | ya       | ya      | tidak | tidak    |
| IconButton        | ya      | ya      | ya      | ya       | tidak   | tidak | ya       |
| Input             | ya      | tidak   | ya      | ya       | tidak   | ya    | tidak    |
| Search            | ya      | tidak   | ya      | ya       | tidak   | tidak | tidak    |
| CurrencyInput     | ya      | tidak   | ya      | ya       | tidak   | ya    | tidak    |
| QuantityStepper   | ya      | ya      | tidak   | ya       | tidak   | tidak | tidak    |
| Chip              | ya      | ya      | ya      | ya       | tidak   | tidak | ya       |
| ProductCard       | ya      | ya      | tidak   | ya       | tidak   | tidak | ya       |
| PaymentMethodCard | ya      | ya      | ya      | ya       | tidak   | tidak | ya       |
| Tab               | ya      | ya      | ya      | tidak    | tidak   | tidak | ya       |
| Badge             | ya      | tidak   | tidak   | tidak    | tidak   | tidak | tidak    |
| DatePickerSheet   | ya      | ya      | ya      | ya       | tidak   | tidak | ya       |
| DateRangeChips    | ya      | ya      | ya      | ya       | tidak   | tidak | ya       |
| DashboardMetricCard | ya    | tidak   | tidak   | tidak    | tidak   | tidak | tidak    |
| ExpenseRow        | ya      | ya      | tidak   | tidak    | tidak   | tidak | tidak    |
| Toast             | ya      | tidak   | tidak   | tidak    | tidak   | ya    | tidak    |

---

## 8. Motion

### 8.1 Prinsip

- Motion untuk menjelaskan perubahan, bukan dekorasi.
- Cepat, tenang, tanpa bounce.
- Jangan menunda checkout.
- Hormati reduced motion.
- Jangan memakai scroll reveal di aplikasi.

### 8.2 Duration

| Token          | Nilai  | Pemakaian       |
| -------------- | ------ | --------------- |
| `motion-press` | 100 ms | Press feedback  |
| `motion-fast`  | 150 ms | Dialog, toast   |
| `motion-base`  | 200 ms | Sheet, tab      |
| `motion-slow`  | 250 ms | Page transition |

### 8.3 Easing

- Enter: `cubic-bezier(0.2, 0, 0, 1)`.
- Exit: `cubic-bezier(0.4, 0, 1, 1)`.
- Jangan memakai spring bounce untuk POS.
- Jangan memakai animasi lebih dari 300 ms.

### 8.4 Feedback

- Press: background/opacity change.
- Scale hanya 0.98 untuk card/tombol jika perlu.
- Jangan scale pada input.
- Jangan animasi angka total.
- Loading: spinner pada tombol, skeleton pada list.
- Success: toast/check, bukan animasi besar.

### 8.5 Reduced Motion

- Cek `AccessibilityInfo.isReduceMotionEnabled()`.
- Jika aktif:
  - hilangkan slide/scale,
  - gunakan fade 0 ms atau langsung final state,
  - tetap tampilkan feedback pressed.
- Jangan menyembunyikan informasi karena reduced motion.

---

## 9. Accessibility

### 9.1 Touch

- Minimum 44×44dp.
- Kontrol utama 48dp.
- Gap antar target minimal 8dp.
- Icon kecil memakai `hitSlop`.
- Jangan menaruh target berdekatan tanpa gap.

### 9.2 Kontras

- Teks normal >=4.5:1.
- Teks besar >=3:1.
- Ikon fungsional >=3:1.
- Border input >=3:1.
- Fokus >=3:1.
- Status tidak hanya warna.

### 9.3 Screen Reader

- Semua tombol punya label.
- Icon-only button punya `accessibilityLabel`.
- QuantityStepper: “Kurangi qty”, “Tambah qty”.
- CurrencyInput: “Total pembayaran, Rp45.000”.
- Badge status: teks + ikon.
- Gambar dekoratif: `accessibilityElementsHidden`.
- Logo: label “RAVIKA POS”.
- Jangan membaca angka sebagai karakter terpisah.

### 9.4 Focus

- Focus ring 2px `focus-ring`.
- Offset 2px.
- Jangan menghapus focus outline.
- Urutan fokus mengikuti visual.
- Dialog menahan fokus di dalam.
- Sheet mengembalikan fokus setelah tutup.

### 9.5 Font Scaling

- Jangan mematikan `allowFontScaling` untuk teks UI.
- Layout harus tetap terbaca pada 1.3×.
- Tombol boleh tumbuh tinggi.
- Jangan memotong teks tanpa ellipsis/akses penuh.
- Receipt image boleh fixed layout.

### 9.6 Dark Mode

- Semua komponen diuji light/dark.
- Logo memakai varian putih di dark.
- Primary text/link memakai `#4D94FF`.
- Tombol primary tetap `#0066EE` + putih.
- Shadow lebih pekat.
- Receipt tetap putih-hitam.
- Jangan memakai pure black text di dark.

### 9.7 Checklist Aksesibilitas

- [ ] Touch target >=44dp.
- [ ] Kontras teks >=4.5:1.
- [ ] Fokus terlihat.
- [ ] Icon button punya label.
- [ ] Status punya teks/ikon.
- [ ] Font scale 1.3 tidak memotong.
- [ ] Dark mode kontras.
- [ ] Reduced motion dihormati.
- [ ] Error dekat field.
- [ ] Dialog bisa ditutup.

---

## 10. Content Guidelines

### 10.1 Prinsip Copy

- Bahasa Indonesia.
- Kalimat pendek.
- Kata kerja jelas.
- Tanpa jargon.
- Tanpa ALL CAPS.
- Tanpa tanda seru berlebihan.
- Fokus pada aksi berikutnya.

### 10.2 Label Tombol

| Pakai         | Hindari     |
| ------------- | ----------- |
| Simpan        | Submit      |
| Batal         | Cancel      |
| Bayar         | Checkout    |
| Tambah Produk | Add Product |
| Bagikan Struk | Share       |
| Retur         | Refund      |
| Tutup Buku    | Closing     |
| Coba Lagi     | Retry       |
| Hapus         | Delete      |
| Konfirmasi    | OK          |

### 10.3 Format Angka

| Jenis           | Format              |
| --------------- | ------------------- |
| Uang            | `Rp15.000`          |
| Uang negatif    | `-Rp5.000`          |
| Qty             | `0,5 kg`            |
| Persen          | `10%`               |
| Tanggal         | `03 Des 2026`       |
| Waktu           | `14:05`             |
| Nomor transaksi | `TRX-20261203-0001` |
| Nomor retur     | `RET-20261203-0001` |

### 10.4 Status

| Status         | Copy                  |
| -------------- | --------------------- |
| Lunas          | “Lunas”               |
| Retur sebagian | “Retur sebagian”      |
| Retur penuh    | “Retur penuh”         |
| Stok kritis    | “Stok kritis”         |
| Stok habis     | “Stok habis”          |
| Tutup buku     | “Sudah ditutup”       |
| Snapshot usang | “Perlu tutup ulang”   |
| Backup         | “Belum pernah backup” |

### 10.5 Error

Format:

```text
Apa yang salah + langkah berikutnya.
```

Contoh:

- “Uang diterima kurang Rp5.000.”
- “Qty retur melebihi sisa 2 pcs.”
- “SKU sudah dipakai produk lain.”
- “File backup tidak valid. Pilih file .ravika.”
- “Database gagal dibuka. Coba lagi atau restore backup.”

Jangan:

- “Error 500.”
- “Invalid input.”
- “Something went wrong.”
- Stack trace.
- SQL mentah.

### 10.6 Empty State

Format:

```text
Judul + penjelasan singkat + aksi.
```

Contoh:

- “Belum ada produk. Tambah produk pertama untuk mulai berjualan.”
- “Belum ada transaksi hari ini. Buka Kasir untuk mulai.”
- “Belum ada pengeluaran. Catat pengeluaran pertama.”

### 10.7 Microcopy

- “Stok boleh minus. Lanjutkan?”
- “Diskon melebihi subtotal.”
- “Tutup buku sudah ada. Perbarui snapshot?”
- “Backup tidak terenkripsi. Simpan file di tempat aman.”
- “PIN hanya mengunci aplikasi, bukan mengenkripsi database.”

---

## 11. Implementation

### 11.1 Source of Truth

| Aset                    | Lokasi                           |
| ----------------------- | -------------------------------- |
| Token warna/type/radius | `src/global.css`                 |
| Token JS (size/motion)  | `src/ui/theme/tokens.ts`         |
| Komponen                | `src/ui/components`              |
| Formatter               | `src/ui/formatters.ts`           |
| Gallery                 | `src/app/dev/ui.tsx`             |
| Logo                    | `assets/logo.png` dan turunannya |
| Dokumen                 | `docs/DESIGN_SYSTEM.md`          |

### 11.2 Struktur `src/ui`

```text
src/ui/
├── components/
│   ├── button.tsx
│   ├── icon-button.tsx
│   ├── input.tsx
│   ├── currency-input.tsx
│   ├── quantity-input.tsx
│   ├── search-input.tsx
│   ├── card.tsx
│   ├── list-item.tsx
│   ├── badge.tsx
│   ├── chip.tsx
│   ├── sheet.tsx
│   ├── dialog.tsx
│   ├── toast.tsx
│   ├── empty-state.tsx
│   ├── error-state.tsx
│   ├── skeleton.tsx
│   ├── screen.tsx
│   └── ...
├── theme/
│   ├── tokens.ts
│   └── logo.ts
└── formatters.ts
```

Domain components tinggal di feature:

```text
src/features/sales/components/
├── product-card.tsx
├── cart-line.tsx
├── cart-summary-bar.tsx
├── payment-method-card.tsx
├── cash-keypad.tsx
└── receipt-template.tsx
```

### 11.3 Uniwind Token CSS

```css
@import 'tailwindcss';
@import 'uniwind';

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
}

@layer theme {
  :root {
    @variant light {
      --color-background: #f7f9fc;
      --color-surface: #ffffff;
      --color-surface-muted: #f0f4f9;
      --color-border: #e4eaf2;
      --color-border-strong: #cbd5e1;
      --color-foreground: #000000;
      --color-foreground-secondary: #475467;
      --color-foreground-muted: #667085;
      --color-foreground-disabled: #98a2b3;

      --color-primary: #0066ee;
      --color-primary-pressed: #0052be;
      --color-primary-text: #0066ee;
      --color-primary-soft: #eaf2ff;
      --color-primary-soft-foreground: #0047a3;
      --color-primary-disabled-bg: #b3d1ff;
      --color-primary-disabled-foreground: #0047a3;
      --color-on-primary: #ffffff;

      --color-success: #067647;
      --color-success-strong: #12b76a;
      --color-success-soft: #d1fadf;

      --color-warning: #b54708;
      --color-warning-strong: #f79009;
      --color-warning-soft: #fef0c7;

      --color-danger: #b42318;
      --color-danger-strong: #d92d20;
      --color-danger-soft: #fee4e2;
      --color-on-danger: #ffffff;

      --color-info: #0047a3;
      --color-info-strong: #0066ee;
      --color-info-soft: #eaf2ff;

      --color-overlay: rgba(0, 0, 0, 0.48);
      --color-focus-ring: #0066ee;
    }

    @variant dark {
      --color-background: #000000;
      --color-surface: #121826;
      --color-surface-muted: #1c2536;
      --color-border: #2a3547;
      --color-border-strong: #3b4a61;
      --color-foreground: #ffffff;
      --color-foreground-secondary: #c7d2e3;
      --color-foreground-muted: #94a3b8;
      --color-foreground-disabled: #64748b;

      --color-primary: #0066ee;
      --color-primary-pressed: #0052be;
      --color-primary-text: #4d94ff;
      --color-primary-soft: #0b1b33;
      --color-primary-soft-foreground: #bfdbfe;
      --color-primary-disabled-bg: #1c2536;
      --color-primary-disabled-foreground: #64748b;
      --color-on-primary: #ffffff;

      --color-success: #4ade80;
      --color-success-strong: #22c55e;
      --color-success-soft: #0b2a1b;

      --color-warning: #fbbf24;
      --color-warning-strong: #f59e0b;
      --color-warning-soft: #2a1f0a;

      --color-danger: #f87171;
      --color-danger-strong: #d92d20;
      --color-danger-soft: #2a1215;
      --color-on-danger: #ffffff;

      --color-info: #4d94ff;
      --color-info-strong: #0066ee;
      --color-info-soft: #0b1b33;

      --color-overlay: rgba(0, 0, 0, 0.72);
      --color-focus-ring: #4d94ff;
    }
  }
}
```

### 11.4 TS Token

```ts
// src/ui/theme/tokens.ts
export const controlHeight = {
  sm: 44,
  md: 48,
  lg: 56,
} as const;

export const iconSize = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 48,
} as const;

export const motion = {
  press: 100,
  fast: 150,
  base: 200,
  slow: 250,
} as const;

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;
```

### 11.5 Class Name Rules

- Gunakan `className` untuk styling statis.
- Gunakan `style` hanya untuk nilai dinamis (width, transform, warna dari props).
- Jangan hardcode hex.
- Gunakan helper `cn` untuk conditional class.
- Jangan memakai `cva`; variant map sederhana lebih mudah dibaca.
- Jangan memakai `StyleSheet` kecuali untuk performa komponen animasi.

Contoh:

```tsx
<Pressable
  className={cn(
    'h-12 rounded-md items-center justify-center px-4',
    variant === 'primary' && 'bg-primary',
    variant === 'secondary' && 'bg-surface border border-border',
    disabled && 'opacity-50',
  )}
  accessibilityRole="button"
  accessibilityLabel={label}
/>
```

### 11.6 Logo Component

```tsx
// src/ui/theme/logo.ts
// Buat varian ini dulu; lihat Bagian 14 Open Items.
export const logoAssets = {
  color: require('../../../assets/brand/logo-mark-color.png'),
  white: require('../../../assets/brand/logo-mark-white.png'),
  black: require('../../../assets/brand/logo-mark-black.png'),
} as const;
```

Aturan:

- Pilih varian berdasarkan tema dan background.
- Jangan memakai `assets/logo.png` mentah di UI kecil.
- Gunakan `resizeMode="contain"`.
- Jangan memberi `tintColor` pada logo full-color.
- Untuk logo putih, gunakan aset putih, bukan tint.

### 11.7 In-App Gallery

Route: `/dev/ui`.

Isi:

- Color tokens.
- Typography scale.
- Spacing scale.
- Radius.
- Buttons semua varian dan state.
- Inputs dan error.
- Chips.
- Badges.
- Cards.
- Sheets.
- Dialogs.
- Toasts.
- Empty/error/loading.
- ProductCard, CartLine, CartSummaryBar, PaymentMethodCard, CashKeypad, TransactionRow, ReceiptTemplate.
- Light/dark toggle.
- Font scale test.

Aturan:

- Route tersedia di `__DEV__` atau preview internal dengan `extra.devUi = true`.
- Production: `extra.devUi = false`, route redirect ke Beranda.
- Jangan ship ke production.
- Gunakan data dummy.
- Jangan hubungkan ke database.

### 11.8 Test ID Convention

```text
<screen>.<element>.<action>
```

Contoh:

- `pos.product.123`
- `pos.cart.open`
- `pos.payment.confirm`
- `pos.cash.keypad.5`
- `product.form.save`
- `return.qty.<transactionItemId>`
- `close.actual-cash.input`
- `backup.create.button`
- `dev.theme.toggle`

Aturan:

- testID stabil.
- Jangan memakai teks yang bisa berubah.
- testID tidak menggantikan accessibility label.

---

## 12. Governance

### 12.1 Menambah Komponen

1. Cek apakah komponen sudah ada.
2. Tentukan apakah shared (`src/ui`) atau domain (`features/*/components`).
3. Tulis spesifikasi: anatomi, varian, size, state.
4. Implementasikan dengan token.
5. Tambah ke `/dev/ui`.
6. Uji light/dark.
7. Uji font scale 1.3.
8. Uji a11y label.
9. Tambah test jika logika non-trivial.
10. Update dokumen ini.

### 12.2 Mengubah Token

1. Alasan perubahan.
2. Cek kontras.
3. Cek dark mode.
4. Cek semua komponen yang memakai token.
5. Update `global.css`.
6. Update dokumen.
7. Tambah catatan versi.

### 12.3 Menambah Dependency UI

- Apakah P0 butuh?
- Apakah bisa dibuat dengan komponen yang ada?
- Apakah kompatibel Expo Go?
- Apakah menambah native code?
- Apakah menambah ukuran bundle?
- Apakah konsisten dengan Uniwind?
- Tambah ADR.

### 12.4 Versi

- Design system version mengikuti dokumen ini.
- Perubahan breaking (token dihapus/rename) menaikkan versi minor.
- Perubahan kecil (nilai token) menaikkan patch.
- Dokumentasikan di changelog.

### 12.5 Larangan

- Jangan menambah warna baru tanpa token.
- Jangan menambah font baru tanpa persetujuan.
- Jangan menambah icon library baru.
- Jangan memakai gradient UI.
- Jangan memakai shadow tebal.
- Jangan memakai emoji.
- Jangan menyalin style dari aplikasi lain tanpa adaptasi.
- Jangan membuat komponen satu-off di layar.

---

## 13. Checklists

### 13.1 UI Review

- [ ] Warna dari token.
- [ ] Typography dari skala.
- [ ] Spacing dari skala.
- [ ] Radius sesuai komponen.
- [ ] Light mode benar.
- [ ] Dark mode benar.
- [ ] Kontras >=4.5:1.
- [ ] Touch target >=44dp.
- [ ] Icon punya label.
- [ ] Status punya teks/ikon.
- [ ] Angka tabular.
- [ ] Empty state ada aksi.
- [ ] Error state ada retry.
- [ ] Loading state ada.
- [ ] Font scale 1.3 tidak memotong.
- [ ] Reduced motion.
- [ ] testID.

### 13.2 Komponen Baru

- [ ] Nama dan tujuan jelas.
- [ ] Anatomi.
- [ ] Varian.
- [ ] Size.
- [ ] State.
- [ ] Light/dark.
- [ ] A11y.
- [ ] TestID.
- [ ] Gallery entry.
- [ ] Docs update.

### 13.3 Dark Mode

- [ ] Background/surface hierarchy.
- [ ] Text contrast.
- [ ] Border contrast.
- [ ] Primary text/link.
- [ ] Primary button contrast.
- [ ] Semantic badges.
- [ ] Shadow.
- [ ] Logo white.
- [ ] Receipt tetap light.
- [ ] Screenshot review.

### 13.4 Logo

- [ ] Varian benar.
- [ ] Clear space.
- [ ] Minimum size.
- [ ] Tidak stretch.
- [ ] Tidak recolor.
- [ ] Tidak shadow.
- [ ] Background aman.
- [ ] App icon aman di mask.
- [ ] Splash light/dark.

---

## 14. Open Items

| Item                    | Status       | Catatan                             |
| ----------------------- | ------------ | ----------------------------------- |
| Logo mark color trimmed | Selesai M0 | `assets/logo.png` masih ada padding |
| Logo mark white | Selesai M0 | Untuk dark mode dan app icon        |
| Logo mark black | Selesai M0 | Untuk receipt/print                 |
| Lockup light/dark | Selesai M0 | Mark + wordmark                     |
| App icon 1024 | Selesai M0 | Background primary + mark putih     |
| Splash light/dark | Selesai M0 | Ukuran Expo                         |
| Custom font             | Ditunda      | System font P0                      |
| Storybook               | Ditunda      | `/dev/ui` P0                        |
| Haptics                 | Ditunda      | P1                                  |
| Ilustrasi               | Ditunda      | Line icon P0                        |
| Chart                   | Tidak ada P0 | Laporan tabel                       |
| Theme manual            | Tidak ada P0 | Ikut sistem                         |
| Logo animation          | Tidak ada    | Jangan animasi logo                 |

---

## 15. Appendix

### 15.1 Contrast Reference

| Warna     | Di atas   | Rasio |
| --------- | --------- | ----: |
| `#0066EE` | `#FFFFFF` |  5.08 |
| `#FFFFFF` | `#0066EE` |  5.08 |
| `#000000` | `#0066EE` |  4.14 |
| `#000000` | `#FFFFFF` | 21.00 |
| `#475467` | `#F7F9FC` |  7.29 |
| `#667085` | `#F7F9FC` |  4.72 |
| `#667085` | `#F0F4F9` |  4.50 |
| `#4D94FF` | `#121826` |  5.91 |
| `#BFDBFE` | `#0B1B33` | 12.13 |
| `#067647` | `#D1FADF` |  5.00 |
| `#B54708` | `#FEF0C7` |  4.78 |
| `#B42318` | `#FEE4E2` |  5.45 |
| `#FFFFFF` | `#D92D20` |  4.83 |
| `#4ADE80` | `#0B2A1B` |  8.85 |
| `#FBBF24` | `#2A1F0A` |  9.69 |
| `#F87171` | `#2A1215` |  6.35 |

### 15.2 Component Inventory

| Grup       | Komponen                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Foundation | Screen, ScrollScreen, Header, Divider, Spacer                                                                        |
| Actions    | Button, IconButton, LinkButton                                                                                       |
| Inputs     | Input, SearchInput, CurrencyInput, QuantityInput, Select, Checkbox, SwitchRow, FormField, FormSection, FormActions |
| Display    | Card, ListItem, Badge, Chip, EmptyState, ErrorState, Skeleton                                                        |
| Navigation | TabBar, SegmentedControl, DateRangeChips, DatePickerSheet, Sheet, Dialog                                            |
| Feedback   | Toast, LoadingOverlay, ConfirmDialog                                                                                 |
| Domain     | ProductRow, CategoryRow, StockMovementRow, ChecklistCard, CartLine, CartSummaryBar, PaymentMethodCard, CashKeypad, StockBadge, CloseSummary, CloseRecapDocument, ExpenseRow, ExpenseCategoryRow, DashboardMetricCard, QuickActions, CloseStatusCard, CriticalStockList, TopProductsList, HppWarning, Receipt, PinKeypad |
| Dev        | TokenSwatch, ComponentSection, ThemeToggle                                                                           |

### 15.3 Token Reference

| Grup      | Token                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color     | background, surface, surface-muted, border, border-strong, foreground, foreground-secondary, foreground-muted, foreground-disabled, primary, primary-pressed, primary-text, primary-soft, primary-soft-foreground, primary-disabled-bg, primary-disabled-foreground, on-primary, success, success-strong, success-soft, warning, warning-strong, warning-soft, danger, danger-strong, danger-soft, on-danger, info, info-strong, info-soft, overlay, focus-ring |
| Type      | display, h1, h2, h3, body, body-strong, body-sm, caption, overline, amount-lg, amount-md, amount-sm, receipt, receipt-strong                                                                                                                                                                                                                                                                                                                                    |
| Spacing   | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Radius    | xs, sm, md, lg, xl, full                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Border    | 1px, 2px                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Elevation | none, sheet, modal, toast                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Motion    | press, fast, base, slow                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Icon      | xs, sm, md, lg, xl                                                                                                                                                                                                                                                                                                                                                                                                                                              |

### 15.4 Logo Checklist

- [ ] Gunakan varian yang benar.
- [ ] Clear space 0.5× tinggi mark.
- [ ] Minimum 24dp mark, 120dp lockup.
- [ ] Jangan stretch.
- [ ] Jangan recolor.
- [ ] Jangan rotate.
- [ ] Jangan shadow/outline.
- [ ] Jangan di atas foto.
- [ ] Jangan potong ribbon.
- [ ] App icon aman di mask.
- [ ] Splash light/dark.
- [ ] Receipt mono.

### 15.5 Referensi

- `docs/PRD.md`.
- `docs/ARCHITECTURE.md`.
- Logo: `assets/logo.png`.
- Uniwind: <https://docs.uniwind.dev/>
- Uniwind Theming: <https://docs.uniwind.dev/theming/global-css>
- Lucide: <https://lucide.dev/>
- WCAG Contrast: <https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html>
- React Native Accessibility: <https://reactnative.dev/docs/accessibility>
- Expo Router: <https://docs.expo.dev/router/introduction/>
- Gorhom Bottom Sheet: <https://gorhom.dev/react-native-bottom-sheet/>
- FlashList: <https://shopify.github.io/flash-list/>

---

## Penutup

Design system ini mengunci bahasa visual RAVIKA POS:

- netral dan tenang,
- biru untuk aksi,
- hitam untuk data,
- putih untuk ruang,
- border tipis,
- angka jelas,
- sentuhan aman,
- dark mode setara.

Komponen baru, warna baru, atau font baru tidak boleh masuk tanpa mengikuti governance di Bagian 12.

Jika ragu:

1. Pilih netral.
2. Pilih border, bukan shadow.
3. Pilih teks hitam, bukan abu muda.
4. Pilih tombol 48dp.
5. Pilih angka tabular.
6. Pilih aksi berikutnya, bukan hiasan.

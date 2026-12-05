---
Nama Produk: "RAVIKA POS"
Versi Dokumen: "1.0"
Status: "Approved — siap implementasi MVP"
Tanggal: "3 Desember 2026"
Platform: "Android"
Stack: "Expo SDK 57, React Native 0.86, Expo Router, Uniwind, Zustand, SQLite"
Model Operasional: "Offline-first, single-device, single-owner"
Bahasa Produk: "Indonesia"
Mata Uang: "IDR"
Cakupan Versi: "P0 / MVP"
---

# PRD — RAVIKA POS

Dokumen ini adalah sumber kebenaran produk untuk MVP RAVIKA POS. Implementasi P0 tidak boleh menyimpang dari dokumen ini tanpa persetujuan pemilik produk.

| Field             | Nilai                                                                 |
| ----------------- | --------------------------------------------------------------------- |
| Nama Produk       | RAVIKA POS                                                            |
| Versi Dokumen     | 1.0                                                                   |
| Status            | Approved — siap implementasi MVP                                      |
| Tanggal           | 3 Desember 2026                                                       |
| Platform          | Android                                                               |
| Stack             | Expo SDK 57, React Native 0.86, Expo Router, Uniwind, Zustand, SQLite |
| Model Operasional | Offline-first, single-device, single-owner                            |
| Bahasa Produk     | Indonesia                                                             |
| Mata Uang         | IDR                                                                   |
| Cakupan Versi     | P0 / MVP                                                              |

---

## Daftar Isi

| Bagian | Judul                                                                                    | Isi                                                  |
| ------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 0      | [Cara Membaca Dokumen Ini](#0-cara-membaca-dokumen-ini)                                  | Cara membaca dokumen dan aturan untuk AI agent       |
| 1      | [Ringkasan Produk](#1-ringkasan-produk)                                                  | Ringkasan produk, masalah, solusi, definisi sukses   |
| 2      | [Tujuan dan Non-Tujuan](#2-tujuan-dan-non-tujuan)                                        | Tujuan, non-goals, anti-goals                        |
| 3      | [Pengguna dan Konteks](#3-pengguna-dan-konteks)                                          | Pengguna dan konteks operasional                     |
| 4      | [Prinsip Produk](#4-prinsip-produk)                                                      | Prinsip produk                                       |
| 5      | [Ruang Lingkup dan Prioritas](#5-ruang-lingkup-dan-prioritas)                            | Ruang lingkup P0–P3 dan pembagian universal/vertical |
| 6      | [Terminologi](#6-terminologi)                                                            | Terminologi                                          |
| 7      | [Keputusan Produk (Decision Log)](#7-keputusan-produk-decision-log)                      | Decision log                                         |
| 8      | [Aturan Bisnis Global](#8-aturan-bisnis-global)                                          | Aturan bisnis global                                 |
| 9      | [Arsitektur Informasi dan Navigasi](#9-arsitektur-informasi-dan-navigasi)                | Arsitektur informasi dan navigasi                    |
| 10     | [Functional Requirements](#10-functional-requirements)                                   | Functional requirements per modul                    |
| 11     | [Alur Pengguna Utama](#11-alur-pengguna-utama)                                           | Alur pengguna utama                                  |
| 12     | [Acceptance Criteria End-to-End](#12-acceptance-criteria-end-to-end)                     | Acceptance criteria end-to-end                       |
| 13     | [Data Model](#13-data-model)                                                             | Data model, invariant, indeks, seed, retensi         |
| 14     | [Non-Functional Requirements](#14-non-functional-requirements)                           | Non-functional requirements                          |
| 15     | [Error Handling dan Edge Cases](#15-error-handling-dan-edge-cases)                       | Error handling dan edge cases                        |
| 16     | [Keamanan, Privasi, dan Backup](#16-keamanan-privasi-dan-backup)                         | Keamanan, privasi, backup                            |
| 17     | [Metrik dan Kriteria Keluar MVP](#17-metrik-dan-kriteria-keluar-mvp)                     | Metrik dan kriteria keluar MVP                       |
| 18     | [Roadmap](#18-roadmap)                                                                   | Roadmap P1–P3                                        |
| 19     | [Risiko dan Mitigasi](#19-risiko-dan-mitigasi)                                           | Risiko dan mitigasi                                  |
| 20     | [Pertanyaan Terbuka dan Keputusan Ditunda](#20-pertanyaan-terbuka-dan-keputusan-ditunda) | Pertanyaan terbuka dan keputusan ditunda             |
| 21     | [Definition of Done](#21-definition-of-done)                                             | Definition of Done                                   |
| 22     | [Traceability Matrix](#22-traceability-matrix)                                           | Traceability matrix                                  |
| 23     | [Penutup](#23-penutup)                                                                   | Penutup                                              |

**Jalur baca cepat untuk AI agent:** Bagian 0.3, 5.1, 7, 8, 10, 12, 13, 14, dan 21.

**Jalur baca cepat untuk manusia:** Bagian 1–5, lalu 10–12.

**Daftar isi rinci:**

- [PRD — RAVIKA POS](#prd--ravika-pos)
  - [Daftar Isi](#daftar-isi)
  - [0. Cara Membaca Dokumen Ini](#0-cara-membaca-dokumen-ini)
    - [0.1 Kata Kunci Normatif](#01-kata-kunci-normatif)
    - [0.2 Prioritas](#02-prioritas)
    - [0.3 Aturan untuk AI Agent](#03-aturan-untuk-ai-agent)
    - [0.4 Istilah Status Dokumen](#04-istilah-status-dokumen)
  - [1. Ringkasan Produk](#1-ringkasan-produk)
    - [1.1 Visi](#11-visi)
    - [1.2 Masalah Utama](#12-masalah-utama)
    - [1.3 Solusi MVP](#13-solusi-mvp)
    - [1.4 Definisi Sukses](#14-definisi-sukses)
  - [2. Tujuan dan Non-Tujuan](#2-tujuan-dan-non-tujuan)
    - [2.1 Goals](#21-goals)
    - [2.2 Non-Goals MVP](#22-non-goals-mvp)
    - [2.3 Anti-Goals](#23-anti-goals)
  - [3. Pengguna dan Konteks](#3-pengguna-dan-konteks)
    - [3.1 Persona Utama](#31-persona-utama)
    - [3.2 Konteks Operasional](#32-konteks-operasional)
    - [3.3 Asumsi](#33-asumsi)
  - [4. Prinsip Produk](#4-prinsip-produk)
  - [5. Ruang Lingkup dan Prioritas](#5-ruang-lingkup-dan-prioritas)
    - [5.1 P0 — Universal Core](#51-p0--universal-core)
    - [5.2 P1 — Setelah MVP](#52-p1--setelah-mvp)
    - [5.3 P2 — Could Have](#53-p2--could-have)
    - [5.4 P3 — Future](#54-p3--future)
    - [5.5 Universal Core vs Business-Specific](#55-universal-core-vs-business-specific)
  - [6. Terminologi](#6-terminologi)
  - [7. Keputusan Produk (Decision Log)](#7-keputusan-produk-decision-log)
  - [8. Aturan Bisnis Global](#8-aturan-bisnis-global)
  - [9. Arsitektur Informasi dan Navigasi](#9-arsitektur-informasi-dan-navigasi)
    - [9.1 Struktur Tab](#91-struktur-tab)
    - [9.2 Peta Layar](#92-peta-layar)
    - [9.3 Prinsip Navigasi](#93-prinsip-navigasi)
  - [10. Functional Requirements](#10-functional-requirements)
    - [10.1 SET — Setup, Profil, dan Keamanan](#101-set--setup-profil-dan-keamanan)
    - [10.2 DASH — Dashboard](#102-dash--dashboard)
    - [10.3 POS — Kasir dan Checkout](#103-pos--kasir-dan-checkout)
    - [10.4 PROD — Produk](#104-prod--produk)
    - [10.5 CAT — Kategori Produk](#105-cat--kategori-produk)
    - [10.6 INV — Inventaris](#106-inv--inventaris)
    - [10.7 TXN — Transaksi](#107-txn--transaksi)
    - [10.8 RET — Retur dan Refund](#108-ret--retur-dan-refund)
    - [10.9 EXP — Pengeluaran](#109-exp--pengeluaran)
    - [10.10 CLOSE — Tutup Buku Harian](#1010-close--tutup-buku-harian)
    - [10.11 RPT — Laporan](#1011-rpt--laporan)
    - [10.12 BKP — Backup dan Restore](#1012-bkp--backup-dan-restore)
  - [11. Alur Pengguna Utama](#11-alur-pengguna-utama)
    - [11.1 Onboarding Pertama](#111-onboarding-pertama)
    - [11.2 Menambah Produk](#112-menambah-produk)
    - [11.3 Transaksi Tunai](#113-transaksi-tunai)
    - [11.4 Transaksi Non-Tunai](#114-transaksi-non-tunai)
    - [11.5 Retur Sebagian](#115-retur-sebagian)
    - [11.6 Pengeluaran](#116-pengeluaran)
    - [11.7 Tutup Buku](#117-tutup-buku)
    - [11.8 Backup dan Restore](#118-backup-dan-restore)
  - [12. Acceptance Criteria End-to-End](#12-acceptance-criteria-end-to-end)
  - [13. Data Model](#13-data-model)
    - [13.1 Prinsip Data](#131-prinsip-data)
    - [13.2 Entitas](#132-entitas)
      - [`business_profile`](#business_profile)
      - [`app_settings`](#app_settings)
      - [`categories`](#categories)
      - [`products`](#products)
      - [`transactions`](#transactions)
      - [`transaction_items`](#transaction_items)
      - [`returns`](#returns)
      - [`return_items`](#return_items)
      - [`stock_movements`](#stock_movements)
      - [`expense_categories`](#expense_categories)
      - [`expenses`](#expenses)
      - [`daily_closes`](#daily_closes)
      - [`schema_migrations`](#schema_migrations)
    - [13.3 Invariant Data](#133-invariant-data)
    - [13.4 Indeks Minimum](#134-indeks-minimum)
    - [13.5 Seed Data](#135-seed-data)
    - [13.6 Retensi Data](#136-retensi-data)
  - [14. Non-Functional Requirements](#14-non-functional-requirements)
    - [14.1 Platform dan Kompatibilitas](#141-platform-dan-kompatibilitas)
    - [14.2 Performa](#142-performa)
    - [14.3 Keandalan](#143-keandalan)
    - [14.4 Keamanan dan Privasi](#144-keamanan-dan-privasi)
    - [14.5 Usability dan Aksesibilitas](#145-usability-dan-aksesibilitas)
    - [14.6 Lokalisasi](#146-lokalisasi)
    - [14.7 Maintainability](#147-maintainability)
  - [15. Error Handling dan Edge Cases](#15-error-handling-dan-edge-cases)
  - [16. Keamanan, Privasi, dan Backup](#16-keamanan-privasi-dan-backup)
    - [16.1 Model Ancaman MVP](#161-model-ancaman-mvp)
    - [16.2 Batasan Keamanan yang Wajib Diungkapkan](#162-batasan-keamanan-yang-wajib-diungkapkan)
    - [16.3 Backup](#163-backup)
  - [17. Metrik dan Kriteria Keluar MVP](#17-metrik-dan-kriteria-keluar-mvp)
    - [17.1 Metrik Produk](#171-metrik-produk)
    - [17.2 Metrik Teknis](#172-metrik-teknis)
    - [17.3 Kriteria Keluar MVP](#173-kriteria-keluar-mvp)
  - [18. Roadmap](#18-roadmap)
    - [18.1 P1 — Grosir dan Kelontong](#181-p1--grosir-dan-kelontong)
    - [18.2 P1 — Operasional dan Data](#182-p1--operasional-dan-data)
    - [18.3 P2 — Vertikal](#183-p2--vertikal)
    - [18.4 P3 — Platform](#184-p3--platform)
  - [19. Risiko dan Mitigasi](#19-risiko-dan-mitigasi)
  - [20. Pertanyaan Terbuka dan Keputusan Ditunda](#20-pertanyaan-terbuka-dan-keputusan-ditunda)
    - [20.1 Pertanyaan Terbuka P0](#201-pertanyaan-terbuka-p0)
    - [20.2 Keputusan Ditunda](#202-keputusan-ditunda)
  - [21. Definition of Done](#21-definition-of-done)
  - [22. Traceability Matrix](#22-traceability-matrix)
  - [23. Penutup](#23-penutup)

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

| Prioritas | Arti                                                          |
| --------- | ------------------------------------------------------------- |
| P0        | Wajib untuk MVP. Harus selesai dan lulus acceptance criteria. |
| P1        | Setelah MVP. Tidak boleh dikerjakan tanpa persetujuan baru.   |
| P2        | Rencana menengah.                                             |
| P3        | Visi jangka panjang.                                          |

### 0.3 Aturan untuk AI Agent

1. Implementasikan hanya fitur P0.
2. Jangan menambah fitur P1/P2/P3 secara diam-diam.
3. Setiap perubahan kode SEBAIKNYA merujuk ke ID requirement, misalnya `POS-015`.
4. Jika kode dan PRD berbeda, PRD adalah sumber kebenaran sampai PRD diubah.
5. Jangan mengganti model data, rumus uang, atau aturan stok tanpa memperbarui PRD.
6. Jangan menambah dependency yang membutuhkan jaringan untuk fitur inti.
7. Semua operasi tulis yang melibatkan lebih dari satu tabel WAJIB memakai transaksi SQLite.
8. Uang dan qty TIDAK BOLEH disimpan sebagai `REAL` atau `FLOAT`.

### 0.4 Istilah Status Dokumen

- **MVP** = seluruh fitur P0.
- **P0** = scope rilis pertama.
- **Ditunda** = fitur sudah diputuskan masuk P1/P2/P3, bukan dibatalkan.
- **Tidak termasuk** = fitur tidak direncanakan untuk MVP.

---

## 1. Ringkasan Produk

### 1.1 Visi

RAVIKA POS adalah aplikasi kasir Android offline-first untuk UMKM Indonesia. Aplikasi harus bisa menggantikan buku catatan penjualan, stok, pengeluaran, dan tutup kas harian untuk pemilik usaha tunggal yang memakai satu perangkat.

### 1.2 Masalah Utama

1. Pemilik UMKM mencatat penjualan dan stok di buku atau spreadsheet terpisah.
2. Data penjualan, stok, dan kas tidak terhubung sehingga laba kotor tidak diketahui.
3. Aplikasi POS yang ada sering bergantung pada internet, langganan, atau hardware mahal.
4. Pemilik sering lupa menghitung kas fisik dan tidak mengetahui selisih kas.
5. Data lokal rawan hilang saat HP rusak atau aplikasi dihapus.

### 1.3 Solusi MVP

Satu aplikasi Android yang menyatukan:

- katalog produk dan stok,
- transaksi kasir dan struk digital,
- retur per item,
- pengeluaran,
- tutup buku harian dengan hitung kas fisik,
- lima laporan inti,
- backup lokal dan restore.

Semua fitur inti berjalan tanpa internet.

### 1.4 Definisi Sukses

MVP dianggap berhasil jika pemilik dapat menjalankan operasional penuh tanpa kertas selama 7 hari berturut-turut:

- mencatat penjualan,
- menjaga stok,
- mencatat pengeluaran,
- menutup buku setiap hari,
- mengetahui laba kotor,
- memulihkan data dari backup.

---

## 2. Tujuan dan Non-Tujuan

### 2.1 Goals

| ID    | Goal                                           | Ukuran                                                     |
| ----- | ---------------------------------------------- | ---------------------------------------------------------- |
| G-001 | Pemilik bisa transaksi pertama tanpa pelatihan | Transaksi pertama selesai < 10 menit setelah onboarding    |
| G-002 | Penjualan, stok, dan kas konsisten             | Tidak ada transaksi yang mengubah stok tanpa ledger        |
| G-003 | Tutup buku harian menggantikan buku kas        | Kas seharusnya dan selisih tersedia setiap hari            |
| G-004 | Data bisa dipulihkan                           | Backup dan restore lulus uji round-trip                    |
| G-005 | Aplikasi tetap cepat di HP murah               | Target performa di Bagian 14 terpenuhi                     |
| G-006 | Retur tidak merusak laporan                    | Stok, omzet, HPP, dan kas konsisten setelah retur sebagian |

### 2.2 Non-Goals MVP

Fitur berikut TIDAK BOLEH masuk P0:

- multi-user dan peran kasir,
- multi-outlet,
- sinkronisasi cloud,
- pembayaran online atau QRIS otomatis,
- printer thermal,
- scan barcode kamera,
- purchase order dan supplier,
- utang dan piutang,
- master pelanggan,
- varian produk,
- harga grosir bertingkat,
- pajak,
- foto produk,
- import/export CSV,
- akuntansi lengkap,
- integrasi marketplace,
- multi-mata uang,
- multi-bahasa.

### 2.3 Anti-Goals

Produk ini TIDAK BOLEH menjadi:

1. Aplikasi akuntansi penuh dengan jurnal dan neraca.
2. ERP untuk perusahaan besar.
3. Aplikasi e-commerce.
4. Aplikasi yang mewajibkan login online.
5. Aplikasi yang mengunci data pengguna di cloud.
6. Aplikasi yang mengorbankan kecepatan kasir demi fitur back-office.

---

## 3. Pengguna dan Konteks

### 3.1 Persona Utama

**Pemilik UMKM tunggal**

- Memiliki satu toko atau warung.
- Memakai satu HP Android untuk operasional.
- Bisa merangkap kasir, pembeli stok, dan pemegang kas.
- Tidak selalu paham istilah akuntansi.
- Membutuhkan angka yang langsung bisa dipakai: omzet, laba kotor, stok, kas.
- Sering berjualan di tempat dengan internet tidak stabil.

### 3.2 Konteks Operasional

| Aspek      | Kondisi                           |
| ---------- | --------------------------------- |
| Perangkat  | Satu HP Android                   |
| Pengguna   | Satu pemilik                      |
| Outlet     | Satu                              |
| Jaringan   | Tidak dibutuhkan untuk fitur inti |
| Pembayaran | Tunai dan non-tunai manual        |
| Struk      | Digital, dibagikan dari HP        |
| Hardware   | Tidak ada di MVP                  |
| Data       | SQLite lokal di perangkat         |
| Backup     | File lokal                        |

### 3.3 Asumsi

1. Perangkat memiliki penyimpanan cukup untuk database dan 7 snapshot.
2. Pemilik bisa membagikan file backup ke penyimpanan eksternal.
3. Pemilik memahami bahwa menghapus aplikasi menghapus data lokal.
4. Jam dan tanggal perangkat dianggap benar.
5. Tidak ada kebutuhan sinkronisasi antarperangkat di MVP.

---

## 4. Prinsip Produk

1. **Offline adalah default.** Fitur P0 tidak boleh gagal karena tidak ada jaringan.
2. **Kasir dulu.** Alur jual harus selesai cepat dan tahan gangguan.
3. **Angka harus bisa dipercaya.** Uang, stok, dan kas harus konsisten dan bisa ditelusuri.
4. **Satu keputusan, satu tempat.** Harga diubah di produk, bukan di checkout.
5. **Koreksi lewat retur.** Transaksi tidak diedit atau dihapus.
6. **Data lokal harus bisa diselamatkan.** Backup bukan fitur tambahan.
7. **Sederhana untuk pemilik, ketat untuk data.** UI sedikit tap, aturan data eksplisit.
8. **Jangan menebak fitur.** Fitur di luar P0 menunggu persetujuan.

---

## 5. Ruang Lingkup dan Prioritas

### 5.1 P0 — Universal Core

| Modul       | Cakupan P0                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------- |
| Setup       | Onboarding, profil usaha, PIN opsional, pengaturan                                           |
| Dashboard   | Ringkasan hari ini, stok kritis, produk terlaris, aksi cepat                                 |
| Kasir       | Grid produk, pencarian, favorit, keranjang, diskon transaksi, tunai/non-tunai, struk digital |
| Produk      | CRUD produk SKU tunggal, kategori, satuan, stok, favorit, aktif/nonaktif                     |
| Inventaris  | Stok otomatis, penyesuaian, ledger mutasi, stok minimum, nilai stok                          |
| Transaksi   | Riwayat, detail, struk ulang, status retur                                                   |
| Retur       | Retur per item sebagian/penuh, refund metode asal, stok kembali                              |
| Pengeluaran | CRUD pengeluaran, kategori, metode tunai/non-tunai                                           |
| Tutup Buku  | Kas awal, kas seharusnya, kas fisik, selisih, snapshot, tutup ulang                          |
| Laporan     | 5 laporan inti dengan filter tanggal                                                         |
| Backup      | Backup manual, snapshot harian, restore, pengingat                                           |

### 5.2 P1 — Setelah MVP

**Grosir dan kelontong:**

- purchase order,
- master supplier,
- utang supplier,
- master pelanggan,
- kasbon pelanggan,
- pembayaran utang dan piutang,
- harga grosir bertingkat.

**Operasional:**

- scan barcode kamera,
- printer thermal Bluetooth 58mm,
- stock opname,
- parkir transaksi,
- split payment,
- catatan per item,
- diskon per item,
- PPN opsional,
- laba rugi per periode.

**Data:**

- import produk CSV,
- export CSV,
- backup cloud,
- foto produk,
- foto nota pengeluaran,
- pengeluaran berulang,
- enkripsi backup.

### 5.3 P2 — Could Have

- modul F&B: meja, tipe pesanan, modifier, status dapur,
- modul jasa: layanan, jadwal, appointment,
- batch dan tanggal kedaluwarsa,
- nomor seri dan IMEI,
- loyalty dan member,
- multi-outlet,
- transfer stok,
- retur purchase,
- bundling produk,
- promo otomatis,
- peran karyawan,
- grafik lanjutan,
- export PDF,
- logo struk,
- timbangan digital,
- printer 80mm,
- customer display.

### 5.4 P3 — Future

- sinkronisasi cloud multi-device,
- QRIS otomatis via payment gateway,
- integrasi marketplace,
- akuntansi lengkap,
- multi-mata uang,
- multi-bahasa,
- e-Faktur,
- API publik,
- kiosk self-order,
- franchise,
- AI insight.

### 5.5 Universal Core vs Business-Specific

| Lapisan            | Isi                                                                      | Status |
| ------------------ | ------------------------------------------------------------------------ | ------ |
| Universal Core     | Produk, stok, transaksi, retur, pengeluaran, tutup buku, laporan, backup | P0     |
| Retail extension   | Grosir, harga bertingkat, pelanggan, supplier, utang-piutang             | P1     |
| F&B module         | Meja, modifier, dapur, tipe pesanan                                      | P2     |
| Service module     | Layanan, jadwal, appointment                                             | P2     |
| Regulated/vertical | Batch, expiry, serial, IMEI                                              | P2     |
| Scale              | Multi-outlet, transfer stok, peran karyawan                              | P2/P3  |

Jenis usaha di onboarding adalah label. Pada MVP, seluruh jenis usaha memakai perilaku inti yang sama.

---

## 6. Terminologi

| Istilah        | Definisi                                                                   |
| -------------- | -------------------------------------------------------------------------- |
| Bisnis         | Satu usaha milik pemilik. Hanya ada satu profil bisnis.                    |
| Produk         | Satu SKU yang dijual. Tidak memiliki varian di MVP.                        |
| SKU            | Kode unik produk. Opsional, tetapi unik jika diisi.                        |
| Satuan         | Unit jual, misalnya pcs, kg, liter.                                        |
| Qty            | Jumlah yang dijual. Boleh desimal hingga 3 angka di belakang koma.         |
| Qty milli      | Representasi integer qty dengan skala 1/1000. Contoh 0,5 = 500.            |
| Harga jual     | Harga per satuan yang dibayar pelanggan.                                   |
| Harga modal    | Harga pokok per satuan untuk menghitung HPP. Opsional, default 0.          |
| HPP            | Harga Pokok Penjualan. Nilai modal barang yang terjual.                    |
| Laba kotor     | Penjualan neto dikurangi HPP.                                              |
| Omzet kotor    | Jumlah subtotal transaksi sebelum diskon.                                  |
| Omzet bersih   | Omzet kotor dikurangi diskon.                                              |
| Penjualan neto | Omzet bersih dikurangi retur pada periode yang sama.                       |
| Transaksi      | Satu kejadian penjualan yang sudah dibayar.                                |
| Retur          | Pengembalian sebagian atau seluruh item dari transaksi.                    |
| Refund         | Uang yang dikembalikan ke pelanggan karena retur.                          |
| Kas awal       | Uang tunai di kasir pada awal hari.                                        |
| Kas seharusnya | Kas awal + penjualan tunai - pengeluaran tunai - refund tunai.             |
| Kas fisik      | Uang tunai yang dihitung pemilik saat tutup buku.                          |
| Selisih kas    | Kas fisik dikurangi kas seharusnya.                                        |
| Tutup buku     | Snapshot rekap harian dan hitung kas fisik.                                |
| Snapshot usang | Tutup buku yang sudah ada transaksi/pengeluaran/retur setelah waktu tutup. |
| Business date  | Tanggal lokal operasional, format `YYYY-MM-DD`.                            |
| Struk digital  | Gambar PNG dan teks ringkas yang bisa dibagikan.                           |
| Backup         | File arsip database dan metadata.                                          |
| Restore        | Mengganti seluruh database aktif dengan isi backup.                        |

---

## 7. Keputusan Produk (Decision Log)

| #   | Topik                          | Keputusan                                                                   | Status    |
| --- | ------------------------------ | --------------------------------------------------------------------------- | --------- |
| 1   | Fokus MVP                      | Retail universal; F&B/jasa tidak di inti                                    | Disetujui |
| 2   | Definisi sukses                | Operasional penuh tanpa kertas                                              | Disetujui |
| 3   | Tutup buku                     | Kas + laba kotor sederhana; HPP dari harga modal; tanpa purchase/utang      | Disetujui |
| 4   | Pembayaran                     | Tunai + non-tunai manual; tanpa gateway                                     | Disetujui |
| 5   | Produk                         | SKU tunggal; tanpa varian; tanpa harga grosir                               | Disetujui |
| 6   | Stok                           | Toggle per produk; boleh minus dengan peringatan; stok minimum; penyesuaian | Disetujui |
| 7   | Struk                          | Digital; tanpa printer                                                      | Disetujui |
| 8   | Backup                         | File lokal + snapshot harian; restore                                       | Disetujui |
| 9   | Master data                    | Tanpa pelanggan dan supplier                                                | Disetujui |
| 10  | Retur                          | Per item, sebagian/penuh; stok kembali; kas keluar                          | Disetujui |
| 11  | Diskon                         | Transaksi saja; nominal atau persen; tanpa pajak                            | Disetujui |
| 12  | Akses                          | PIN opsional; satu peran                                                    | Disetujui |
| 13  | Laporan                        | 5 laporan inti dengan filter tanggal                                        | Disetujui |
| 14  | Pengeluaran                    | Kategori, nominal, metode, catatan; tanpa foto/berulang                     | Disetujui |
| 15  | Satuan                         | Satuan bebas + qty desimal                                                  | Disetujui |
| 16  | Onboarding                     | Wizard 3 langkah + checklist; tanpa data contoh                             | Disetujui |
| 17  | Ekspansi P1                    | Grosir dan kelontong                                                        | Disetujui |
| 18  | Tutup kas                      | Hitung kas fisik + selisih                                                  | Disetujui |
| 19  | Layar kasir                    | Grid + pencarian + favorit + filter kategori                                | Disetujui |
| 20  | Setelah tutup buku             | Snapshot; boleh tutup ulang; tidak mengunci transaksi                       | Disetujui |
| 21  | Orientasi                      | Portrait                                                                    | Disetujui |
| 22  | Format struk                   | PNG + teks via share sheet Android                                          | Disetujui |
| 23  | Retensi snapshot               | 7 snapshot otomatis terakhir                                                | Disetujui |
| 24  | HPP kosong                     | Dianggap 0 dan diberi peringatan                                            | Disetujui |
| 25  | Edit pengeluaran setelah tutup | Diizinkan; tutup ulang memperbarui snapshot                                 | Disetujui |
| 26  | Enkripsi                       | Database dan backup tidak terenkripsi di MVP                                | Disetujui |
| 27  | Stok 0                         | Boleh dijual dengan peringatan                                              | Disetujui |

---

## 8. Aturan Bisnis Global

Aturan di bagian ini berlaku untuk seluruh modul.

| ID     | Aturan                                                                                                                                                                                                                                                                                                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BR-001 | Hanya ada satu profil bisnis, satu perangkat, dan satu pengguna pemilik.                                                                                                                                                                                                                                                                                                             |
| BR-002 | Tanggal operasional default tanggal lokal perangkat saat data dibuat. Transaksi dan retur WAJIB memakai tanggal saat dibuat. Pengeluaran BOLEH memakai tanggal lampau dan TIDAK BOLEH memakai tanggal masa depan. Batas hari adalah pukul 00:00 lokal.                                                                                                                               |
| BR-003 | Semua nilai uang disimpan sebagai integer rupiah. Tidak ada sen.                                                                                                                                                                                                                                                                                                                     |
| BR-004 | Semua qty disimpan sebagai integer milli (1 = 0,001). Contoh 1,5 kg = 1500.                                                                                                                                                                                                                                                                                                          |
| BR-005 | Pembulatan uang memakai setengah ke atas pada nilai positif. Contoh 0,5 rupiah menjadi 1 rupiah.                                                                                                                                                                                                                                                                                     |
| BR-006 | Nomor transaksi dibuat otomatis dengan format `TRX-YYYYMMDD-NNNN`, urut per hari. Nomor retur memakai `RET-YYYYMMDD-NNNN`.                                                                                                                                                                                                                                                           |
| BR-007 | Transaksi yang sudah tersimpan bersifat immutable. Tidak boleh diedit atau dihapus. Koreksi hanya lewat retur.                                                                                                                                                                                                                                                                       |
| BR-008 | Diskon transaksi hanya boleh bernilai 0 sampai subtotal. Diskon tidak boleh membuat total negatif.                                                                                                                                                                                                                                                                                   |
| BR-009 | Diskon transaksi dialokasikan proporsional ke setiap item berdasarkan subtotal item. Porsi awal = `floor(discount_amount × line_subtotal / subtotal)`, dibatasi `line_subtotal`. Sisa pembulatan dibagikan secara berulang satu rupiah per item, mulai dari item terakhir yang masih memiliki kapasitas, sampai sisa habis. Jika subtotal = 0, diskon WAJIB 0 dan tidak ada alokasi. |
| BR-010 | Pembayaran tunai WAJIB memenuhi `uang_diterima >= total`. Kembalian = uang diterima - total.                                                                                                                                                                                                                                                                                         |
| BR-011 | Pembayaran non-tunai tidak memiliki kembalian. Status lunas dikonfirmasi manual oleh pemilik.                                                                                                                                                                                                                                                                                        |
| BR-012 | Refund retur mengikuti metode pembayaran transaksi asal: tunai, QRIS, atau transfer.                                                                                                                                                                                                                                                                                                 |
| BR-013 | Qty retur per item tidak boleh melebihi qty terjual dikurangi qty yang sudah diretur.                                                                                                                                                                                                                                                                                                |
| BR-014 | Nilai refund per item tidak boleh melebihi nilai item setelah diskon dikurangi nilai yang sudah direfund.                                                                                                                                                                                                                                                                            |
| BR-015 | Refund dihitung pada tanggal retur, bukan tanggal transaksi asal.                                                                                                                                                                                                                                                                                                                    |
| BR-016 | Stok boleh menjadi negatif. Kasir WAJIB menampilkan peringatan, tetapi TIDAK BOLEH memblokir penjualan.                                                                                                                                                                                                                                                                              |
| BR-017 | Produk dengan `track_stock = false` tidak memiliki mutasi stok dan tidak muncul di laporan stok.                                                                                                                                                                                                                                                                                     |
| BR-018 | HPP memakai snapshot harga modal pada saat transaksi, bukan harga modal terkini.                                                                                                                                                                                                                                                                                                     |
| BR-019 | Jika harga modal produk 0, laporan laba kotor WAJIB menampilkan peringatan bahwa HPP belum lengkap.                                                                                                                                                                                                                                                                                  |
| BR-020 | SKU bersifat unik tanpa membedakan huruf besar/kecil jika diisi. Spasi awal dan akhir dihapus.                                                                                                                                                                                                                                                                                       |
| BR-021 | Produk yang sudah dipakai transaksi, retur, atau mutasi stok TIDAK BOLEH dihapus permanen. Produk hanya bisa dinonaktifkan.                                                                                                                                                                                                                                                          |
| BR-022 | Kategori yang masih memiliki produk TIDAK BOLEH dihapus.                                                                                                                                                                                                                                                                                                                             |
| BR-023 | Kas seharusnya = kas awal + penjualan tunai - pengeluaran tunai - refund tunai.                                                                                                                                                                                                                                                                                                      |
| BR-024 | Kas awal hari ini = kas fisik aktual dari tutup buku terakhir sebelum hari ini. Nilainya bisa diedit.                                                                                                                                                                                                                                                                                |
| BR-025 | Tutup ulang pada tanggal yang sama menimpa snapshot aktif tanggal tersebut.                                                                                                                                                                                                                                                                                                          |
| BR-026 | Tutup buku TIDAK BOLEH mengunci transaksi. Transaksi setelah tutup membuat snapshot berstatus usang.                                                                                                                                                                                                                                                                                 |
| BR-027 | Restore backup mengganti seluruh data aktif. Sebelum restore, sistem WAJIB membuat snapshot pengaman.                                                                                                                                                                                                                                                                                |
| BR-028 | PIN adalah gerbang UI, bukan enkripsi database. Database dan file backup tetap tidak terenkripsi.                                                                                                                                                                                                                                                                                    |
| BR-029 | Seluruh fitur P0 WAJIB berfungsi tanpa koneksi jaringan.                                                                                                                                                                                                                                                                                                                             |
| BR-030 | Tidak ada pajak di MVP. Harga jual adalah harga final.                                                                                                                                                                                                                                                                                                                               |
| BR-031 | Tidak ada master pelanggan atau supplier di MVP. Transaksi bersifat anonim.                                                                                                                                                                                                                                                                                                          |
| BR-032 | Pengeluaran kategori "Pembelian stok" mengurangi kas, tetapi TIDAK BOLEH menambah HPP. HPP hanya dihitung dari harga modal produk yang terjual.                                                                                                                                                                                                                                      |
| BR-033 | Produk nonaktif tidak muncul di kasir dan tidak bisa dijual.                                                                                                                                                                                                                                                                                                                         |
| BR-034 | Harga produk tidak bisa diubah dari layar kasir. Perubahan harga dilakukan dari modul produk.                                                                                                                                                                                                                                                                                        |
| BR-035 | Menghapus aplikasi atau membersihkan data aplikasi menghapus seluruh database lokal. Backup adalah satu-satunya cara pemulihan.                                                                                                                                                                                                                                                      |
| BR-036 | Program tidak boleh memakai waktu server. Waktu dan tanggal berasal dari perangkat.                                                                                                                                                                                                                                                                                                  |
| BR-037 | Database WAJIB mengaktifkan `PRAGMA foreign_keys = ON` dan mode WAL.                                                                                                                                                                                                                                                                                                                 |
| BR-038 | Semua operasi checkout, retur, penyesuaian stok, dan tutup buku WAJIB atomik. Gagal di tengah proses berarti tidak ada perubahan.                                                                                                                                                                                                                                                    |
| BR-039 | Pengeluaran yang sudah dihapus (soft delete) TIDAK BOLEH muncul di daftar, laporan, atau perhitungan kas.                                                                                                                                                                                                                                                                            |
| BR-040 | Laporan stok mencakup produk nonaktif yang masih dilacak. Daftar stok kritis di dashboard dan inventaris hanya menampilkan produk aktif.                                                                                                                                                                                                                                             |
| BR-041 | Keranjang memakai snapshot harga saat produk ditambahkan. Perubahan harga produk TIDAK BOLEH mengubah item yang sudah ada di keranjang.                                                                                                                                                                                                                                              |
| BR-042 | Setoran modal tunai dicatat dengan menaikkan kas awal. Pengambilan uang pribadi dicatat sebagai pengeluaran tunai kategori Prive.                                                                                                                                                                                                                                                    |
| BR-043 | Struk ulang memakai profil usaha saat ini untuk header, tetapi item, qty, harga, diskon, dan total memakai snapshot transaksi.                                                                                                                                                                                                                                                       |

---

## 9. Arsitektur Informasi dan Navigasi

### 9.1 Struktur Tab

| Tab     | Fungsi                                                         |
| ------- | -------------------------------------------------------------- |
| Beranda | Ringkasan hari ini, status tutup buku, aksi cepat              |
| Kasir   | Transaksi penjualan                                            |
| Produk  | Katalog, kategori, stok                                        |
| Laporan | Lima laporan inti                                              |
| Lainnya | Riwayat transaksi, pengeluaran, tutup buku, backup, pengaturan |

### 9.2 Peta Layar

| Layar                | Deskripsi                        | Route Referensi                          |
| -------------------- | -------------------------------- | ---------------------------------------- |
| Onboarding           | Wizard 3 langkah                 | `/onboarding`                            |
| Kunci PIN            | Layar buka kunci                 | `/kunci`                                 |
| Beranda              | Dashboard harian                 | `/`                                      |
| Kasir                | Grid produk dan keranjang        | `/kasir`                                 |
| Pembayaran           | Sheet pembayaran tunai/non-tunai | `/kasir/pembayaran`                      |
| Struk                | Preview dan bagikan struk        | `/kasir/struk/[id]`                      |
| Daftar Produk        | Cari, filter, kelola produk      | `/produk`                                |
| Form Produk          | Tambah/edit produk               | `/produk/baru`, `/produk/[id]`           |
| Kategori             | Kelola kategori                  | `/produk/kategori`                       |
| Penyesuaian Stok     | Stok masuk/keluar                | `/produk/[id]/stok`                      |
| Mutasi Stok          | Riwayat mutasi produk            | `/produk/[id]/mutasi`                    |
| Laporan              | Hub laporan                      | `/laporan`                               |
| Ringkasan            | Laporan ringkasan periode        | `/laporan/ringkasan`                     |
| Riwayat Transaksi    | Daftar transaksi (M2)            | `/transaksi`                             |
| Riwayat Transaksi    | Laporan transaksi (M3)           | `/laporan/transaksi`                     |
| Penjualan Produk     | Laporan per produk               | `/laporan/produk`                        |
| Laporan Stok         | Posisi dan nilai stok            | `/laporan/stok`                          |
| Laporan Pengeluaran  | Rekap pengeluaran                | `/laporan/pengeluaran`                   |
| Detail Transaksi     | Detail dan aksi retur            | `/transaksi/[id]`                        |
| Retur                | Pilih item dan qty retur         | `/transaksi/[id]/retur`                  |
| Pengeluaran          | Daftar pengeluaran               | `/pengeluaran`                           |
| Form Pengeluaran     | Tambah/edit pengeluaran          | `/pengeluaran/baru`, `/pengeluaran/[id]` |
| Tutup Buku           | Hitung kas dan simpan snapshot   | `/tutup-buku`                            |
| Riwayat Tutup Buku   | Daftar snapshot                  | `/tutup-buku/riwayat`                    |
| Pengaturan           | Menu pengaturan                  | `/pengaturan`                            |
| Profil Usaha         | Edit profil dan footer struk     | `/pengaturan/profil`                     |
| PIN                  | Aktifkan/ubah PIN                | `/pengaturan/pin`                        |
| Kategori Pengeluaran | Kelola kategori pengeluaran      | `/pengaturan/kategori-pengeluaran`       |
| Backup               | Backup dan restore               | `/pengaturan/backup`                     |
| Tentang              | Versi dan informasi              | `/pengaturan/tentang`                    |

Route adalah referensi implementasi. Nama file final boleh berbeda selama peta layar dan alur tetap sama.

### 9.3 Prinsip Navigasi

1. Kasir harus bisa dibuka maksimal satu tap dari Beranda.
2. Kembali dari pembayaran tidak boleh menghapus keranjang.
3. Form yang belum disimpan dan akan ditinggalkan WAJIB meminta konfirmasi.
4. Layar kunci PIN muncul sebelum layar lain jika PIN aktif.
5. Tab bar tidak ditampilkan saat onboarding dan layar kunci.

---

## 10. Functional Requirements

### 10.1 SET — Setup, Profil, dan Keamanan

| ID      | Requirement                                                                                                                                                                                                                        | Prioritas |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| SET-001 | Aplikasi WAJIB menampilkan onboarding saat pertama kali dibuka.                                                                                                                                                                    | P0        |
| SET-002 | Onboarding terdiri dari tiga langkah: nama usaha, jenis usaha, PIN opsional.                                                                                                                                                       | P0        |
| SET-003 | Nama usaha WAJIB diisi, panjang 1–100 karakter.                                                                                                                                                                                    | P0        |
| SET-004 | Jenis usaha WAJIB dipilih dari: retail, warung/kelontong, F&B, jasa, grosir, lainnya.                                                                                                                                              | P0        |
| SET-005 | PIN bersifat opsional, 4–6 digit angka. Jika diaktifkan, PIN harus dikonfirmasi dua kali.                                                                                                                                          | P0        |
| SET-006 | Profil usaha WAJIB menyimpan nama, alamat, telepon, dan footer struk. Alamat dan telepon opsional.                                                                                                                                 | P0        |
| SET-007 | Footer struk maksimal 200 karakter dan memiliki nilai default "Terima kasih".                                                                                                                                                      | P0        |
| SET-008 | Pemilik BOLEH mengubah profil usaha dan jenis usaha kapan saja.                                                                                                                                                                    | P0        |
| SET-009 | Pemilik BOLEH mengaktifkan, menonaktifkan, atau mengubah PIN. Perubahan PIN WAJIB meminta PIN lama.                                                                                                                                | P0        |
| SET-010 | Jika PIN aktif, aplikasi terkunci saat cold start dan saat kembali dari background setelah 5 menit atau lebih.                                                                                                                     | P0        |
| SET-011 | Setelah 5 percobaan PIN salah, aplikasi WAJIB menahan percobaan selama 30 detik.                                                                                                                                                   | P0        |
| SET-012 | Tidak ada pemulihan PIN via email atau server. Lupa PIN hanya bisa diselesaikan dengan reset data atau restore backup.                                                                                                             | P0        |
| SET-013 | Reset data dari menu Pengaturan WAJIB meminta konfirmasi teks `HAPUS` dan PIN jika PIN aktif.                                                                                                                                      | P0        |
| SET-014 | Reset data SEBAIKNYA menawarkan pembuatan backup terlebih dahulu.                                                                                                                                                                  | P0        |
| SET-015 | Layar Tentang WAJIB menampilkan nama aplikasi, versi, dan schema database.                                                                                                                                                         | P0        |
| SET-016 | Aplikasi TIDAK BOLEH mendukung lebih dari satu profil bisnis di MVP.                                                                                                                                                               | P0        |
| SET-017 | Progres onboarding WAJIB disimpan setelah setiap langkah. Aplikasi yang ditutup di tengah onboarding melanjutkan dari langkah terakhir yang belum selesai.                                                                         | P0        |
| SET-018 | Setelah onboarding selesai, pengguna diarahkan ke Beranda dengan checklist awal.                                                                                                                                                   | P0        |
| SET-019 | Dari layar kunci, pemilik BOLEH membuka opsi "Lupa PIN?" yang menawarkan reset data atau restore backup. Keduanya TIDAK meminta PIN, WAJIB memakai konfirmasi teks `HAPUS`, dan WAJIB memperingatkan bahwa data aktif akan hilang. | P0        |

**Acceptance Criteria Modul SET**

- Instalasi baru tidak bisa mengakses tab utama sebelum onboarding selesai.
- PIN salah 5 kali menampilkan hitung mundur 30 detik.
- Menutup aplikasi selama onboarding tidak mengulang langkah yang sudah selesai.
- Reset data menghapus seluruh tabel operasional dan mengembalikan aplikasi ke onboarding.
- Backup yang direstore membawa PIN dari backup.
- Dari layar kunci, "Lupa PIN?" bisa mereset data tanpa PIN setelah konfirmasi `HAPUS`.

---

### 10.2 DASH — Dashboard

| ID       | Requirement                                                                                                                | Prioritas |
| -------- | -------------------------------------------------------------------------------------------------------------------------- | --------- |
| DASH-001 | Beranda WAJIB menampilkan ringkasan hari ini: penjualan neto, jumlah transaksi, laba kotor, pengeluaran, dan kas seharusnya. | P0        |
| DASH-002 | Beranda WAJIB menampilkan maksimal 5 produk aktif dengan stok kritis.                                                      | P0        |
| DASH-003 | Beranda WAJIB menampilkan maksimal 3 produk terlaris hari ini berdasarkan qty terjual.                                     | P0        |
| DASH-004 | Beranda WAJIB memiliki aksi cepat: Kasir, Tambah Produk, Pengeluaran, Tutup Buku.                                          | P0        |
| DASH-005 | Beranda WAJIB menampilkan status tutup buku hari ini: belum, sudah, atau usang.                                            | P0        |
| DASH-006 | Beranda WAJIB menampilkan checklist onboarding yang bisa disembunyikan.                                                    | P0        |
| DASH-007 | Data Beranda WAJIB dimuat ulang setiap layar kembali aktif.                                                                | P0        |
| DASH-008 | Beranda WAJIB memiliki empty state yang mengarahkan ke tambah produk dan transaksi pertama.                                | P0        |

**Aturan Dashboard**

1. Penjualan neto hari ini = penjualan hari ini setelah diskon dikurangi retur hari ini. Label card Beranda memakai “Penjualan neto”; istilah “Omzet bersih” hanya dipakai di laporan.
2. Laba kotor hari ini = penjualan neto hari ini dikurangi HPP neto hari ini.
3. Pengeluaran hari ini mencakup tunai dan non-tunai.
4. Kas seharusnya memakai rumus BR-023 dan kas awal BR-024.
5. Jika tutup buku hari ini sudah ada tetapi ada data baru setelah `closed_at`, status menjadi usang.
6. Produk terlaris dihitung dari qty neto setelah retur.

---

### 10.3 POS — Kasir dan Checkout

| ID      | Requirement                                                                                                                                                                                                                   | Prioritas |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| POS-001 | Kasir WAJIB menampilkan grid produk aktif dengan nama, harga, satuan, dan stok jika dilacak.                                                                                                                                  | P0        |
| POS-002 | Kasir WAJIB menyediakan pencarian berdasarkan nama dan SKU. Pencarian dijalankan setelah debounce 200 ms.                                                                                                                     | P0        |
| POS-003 | Kasir WAJIB menyediakan filter kategori dengan pilihan "Semua".                                                                                                                                                               | P0        |
| POS-004 | Kasir WAJIB menampilkan bagian favorit di atas grid.                                                                                                                                                                          | P0        |
| POS-005 | Tap produk WAJIB menambahkan produk ke keranjang. Tap produk yang sama menambah qty.                                                                                                                                          | P0        |
| POS-006 | Qty keranjang BOLEH diubah dengan input desimal hingga 3 angka di belakang koma. Input menerima koma dan titik.                                                                                                               | P0        |
| POS-007 | Item keranjang BOLEH dihapus satu per satu.                                                                                                                                                                                   | P0        |
| POS-008 | Keranjang BOLEH dikosongkan dengan konfirmasi.                                                                                                                                                                                | P0        |
| POS-009 | Keranjang WAJIB menampilkan subtotal, diskon, dan total.                                                                                                                                                                      | P0        |
| POS-010 | Diskon transaksi BOLEH berupa nominal rupiah atau persen 1–100.                                                                                                                                                               | P0        |
| POS-011 | Diskon TIDAK BOLEH melebihi subtotal.                                                                                                                                                                                         | P0        |
| POS-012 | Checkout WAJIB memilih metode pembayaran: tunai, QRIS, atau transfer.                                                                                                                                                         | P0        |
| POS-013 | Pembayaran tunai WAJIB meminta uang diterima dan menampilkan kembalian.                                                                                                                                                       | P0        |
| POS-014 | Pembayaran non-tunai WAJIB ditandai lunas secara manual dan tidak menampilkan kembalian.                                                                                                                                      | P0        |
| POS-015 | Menyimpan transaksi WAJIB membuat transaksi, item, mutasi stok, dan nomor transaksi dalam satu transaksi database.                                                                                                            | P0        |
| POS-016 | Stok produk dengan `track_stock = true` WAJIB berkurang sesuai qty terjual.                                                                                                                                                   | P0        |
| POS-017 | Setelah transaksi tersimpan, aplikasi WAJIB menampilkan preview struk digital.                                                                                                                                                | P0        |
| POS-018 | Jika stok setelah penjualan negatif, kasir WAJIB menampilkan peringatan sebelum menyimpan, tetapi tetap mengizinkan.                                                                                                          | P0        |
| POS-019 | Tombol bayar WAJIB dinonaktifkan selama proses simpan untuk mencegah duplikasi.                                                                                                                                               | P0        |
| POS-020 | Harga produk TIDAK BOLEH diubah dari layar kasir.                                                                                                                                                                             | P0        |
| POS-021 | Checkout dengan keranjang kosong TIDAK BOLEH diproses.                                                                                                                                                                        | P0        |
| POS-022 | Produk nonaktif TIDAK BOLEH muncul di kasir.                                                                                                                                                                                  | P0        |
| POS-023 | Keranjang WAJIB bertahan saat pengguna berpindah layar atau aplikasi masuk background dalam sesi yang sama.                                                                                                                   | P0        |
| POS-024 | Struk digital WAJIB berisi nama usaha, alamat jika ada, telepon jika ada, nomor transaksi, tanggal dan waktu, item, qty, harga, subtotal, diskon, total, metode bayar, uang diterima dan kembalian untuk tunai, serta footer. | P0        |
| POS-025 | Struk digital WAJIB bisa dibagikan sebagai PNG dan teks melalui share sheet Android.                                                                                                                                          | P0        |
| POS-026 | Jika berbagi struk gagal, transaksi tetap tersimpan dan struk bisa dibuka ulang dari detail transaksi.                                                                                                                        | P0        |
| POS-027 | Tombol cepat nominal uang diterima (uang pas, 50.000, 100.000) SEBAIKNYA tersedia.                                                                                                                                            | P0        |

**Aturan Checkout**

1. Subtotal = jumlah `round(harga_jual × qty_milli / 1000)` per item.
2. Diskon nominal atau persen dihitung terhadap subtotal.
3. Total = subtotal - diskon.
4. Diskon dialokasikan ke item sesuai BR-009.
5. HPP transaksi = jumlah `round(harga_modal × qty_milli / 1000)` per item.
6. Nama produk, SKU, satuan, harga jual, dan harga modal WAJIB disalin ke item transaksi sebagai snapshot.
7. Transaksi tunai menyimpan `cash_received` dan `change_amount`.
8. Transaksi non-tunai menyimpan `cash_received = NULL` dan `change_amount = 0`.
9. Status awal transaksi adalah `paid`.

**Acceptance Criteria Modul POS**

- Menjual 0,5 kg produk berharga 15.000 menghasilkan subtotal 7.500.
- Diskon 10% pada subtotal 50.000 menghasilkan total 45.000.
- Diskon 60.000 pada subtotal 50.000 ditolak.
- Uang diterima 40.000 untuk total 35.000 menghasilkan kembalian 5.000.
- Uang diterima 30.000 untuk total 35.000 ditolak.
- Menekan bayar dua kali cepat hanya menghasilkan satu transaksi.
- Membunuh aplikasi saat menyimpan transaksi tidak menghasilkan transaksi setengah jadi.
- Produk stok 0 tetap bisa dijual dan menampilkan peringatan.

---

### 10.4 PROD — Produk

| ID       | Requirement                                                                                                                                               | Prioritas |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| PROD-001 | Daftar produk WAJIB menampilkan nama, SKU, kategori, harga jual, satuan, dan stok.                                                                        | P0        |
| PROD-002 | Daftar produk WAJIB bisa dicari berdasarkan nama/SKU dan difilter berdasarkan kategori serta status aktif.                                                | P0        |
| PROD-003 | Pemilik WAJIB bisa menambah produk baru.                                                                                                                  | P0        |
| PROD-004 | Pemilik WAJIB bisa mengubah produk yang ada.                                                                                                              | P0        |
| PROD-005 | Field produk: nama, SKU/barcode, kategori, harga jual, harga modal, satuan, lacak stok, stok, stok minimum, favorit, aktif.                               | P0        |
| PROD-006 | Nama produk WAJIB diisi, 1–100 karakter.                                                                                                                  | P0        |
| PROD-007 | SKU opsional, maksimal 50 karakter, unik tanpa membedakan huruf besar/kecil.                                                                              | P0        |
| PROD-008 | Harga jual WAJIB diisi dan bernilai >= 0. Harga modal opsional, default 0, dan >= 0.                                                                      | P0        |
| PROD-009 | Satuan WAJIB diisi, maksimal 20 karakter. Default "pcs".                                                                                                  | P0        |
| PROD-010 | Toggle "Lacak stok" default aktif. Jika nonaktif, field stok dan stok minimum disembunyikan.                                                              | P0        |
| PROD-011 | Stok awal hanya bisa diisi saat membuat produk dan WAJIB dicatat sebagai mutasi `initial`.                                                                | P0        |
| PROD-012 | Stok minimum default 0 dan tidak boleh negatif.                                                                                                           | P0        |
| PROD-013 | Produk BOLEH ditandai favorit. Favorit tampil di kasir.                                                                                                   | P0        |
| PROD-014 | Produk BOLEH dinonaktifkan dan diaktifkan kembali.                                                                                                        | P0        |
| PROD-015 | Produk BOLEH dihapus permanen hanya jika tidak memiliki transaksi, retur, atau mutasi stok selain mutasi `initial`. Mutasi `initial` ikut dihapus dalam transaksi yang sama. Jika memiliki transaksi, retur, atau mutasi lain, produk hanya bisa dinonaktifkan. | P0        |
| PROD-016 | MVP TIDAK BOLEH menyimpan foto produk.                                                                                                                    | P0        |
| PROD-017 | Perubahan harga jual TIDAK BOLEH mengubah transaksi lama.                                                                                                 | P0        |
| PROD-018 | Menghapus atau menonaktifkan produk TIDAK BOLEH menghapus item transaksi lama.                                                                            | P0        |
| PROD-019 | Field stok pada form edit produk bersifat read-only. Perubahan stok hanya lewat penyesuaian stok.                                                         | P0        |

Catatan PROD-015: jika produk dihapus dan hanya memiliki mutasi `initial`, semua mutasi `initial` milik produk ikut dihapus dalam transaksi yang sama. Tidak boleh ada ledger yatim.

**Aturan Produk**

1. Produk aktif dengan stok 0 tetap tampil di kasir.
2. Produk nonaktif tidak tampil di kasir, tetapi tetap tampil di riwayat dan laporan.
3. Mengubah stok manual hanya lewat penyesuaian stok, bukan edit langsung field stok.
4. Saat produk dibuat dengan stok awal > 0, sistem membuat mutasi `initial`.
5. Jika `track_stock = false`, nilai stok diabaikan dan tidak ditampilkan di laporan stok.

**Acceptance Criteria Modul PROD**

- SKU `ABC` dan `abc` dianggap sama dan tidak bisa dipakai dua produk.
- Harga jual negatif ditolak.
- Produk dengan transaksi atau mutasi stok tidak menampilkan aksi hapus permanen.
- Menonaktifkan produk menghilangkannya dari kasir tanpa mengubah riwayat.
- Mengubah harga produk tidak mengubah total transaksi lama.
- Field stok pada form edit tidak bisa diubah langsung.

---

### 10.5 CAT — Kategori Produk

| ID      | Requirement                                                                    | Prioritas |
| ------- | ------------------------------------------------------------------------------ | --------- |
| CAT-001 | Pemilik WAJIB bisa melihat daftar kategori beserta jumlah produk.              | P0        |
| CAT-002 | Pemilik WAJIB bisa menambah kategori dengan nama 1–50 karakter.                | P0        |
| CAT-003 | Nama kategori WAJIB unik tanpa membedakan huruf besar/kecil.                   | P0        |
| CAT-004 | Pemilik WAJIB bisa mengubah nama kategori.                                     | P0        |
| CAT-005 | Kategori yang masih dipakai produk TIDAK BOLEH dihapus.                        | P0        |
| CAT-006 | Produk BOLEH tidak memiliki kategori dan ditampilkan sebagai "Tanpa kategori". | P0        |

---

### 10.6 INV — Inventaris

| ID      | Requirement                                                                                             | Prioritas |
| ------- | ------------------------------------------------------------------------------------------------------- | --------- |
| INV-001 | Penjualan WAJIB membuat mutasi stok keluar untuk produk yang dilacak.                                   | P0        |
| INV-002 | Retur WAJIB membuat mutasi stok masuk untuk produk yang dilacak.                                        | P0        |
| INV-003 | Pemilik WAJIB bisa melakukan penyesuaian stok masuk atau keluar.                                        | P0        |
| INV-004 | Penyesuaian stok WAJIB memiliki qty > 0, alasan, dan catatan opsional.                                  | P0        |
| INV-005 | Alasan penyesuaian manual: restock, rusak, hilang, koreksi, stok opname, lainnya. `stok awal` khusus mutasi `initial` saat produk dibuat, bukan pilihan adjustment manual. | P0        |
| INV-006 | Setiap mutasi WAJIB menyimpan stok sebelum, perubahan, stok sesudah, referensi, dan waktu.              | P0        |
| INV-007 | Riwayat mutasi WAJIB bisa dilihat per produk.                                                           | P0        |
| INV-008 | Daftar stok kritis WAJIB menampilkan produk aktif dengan `track_stock = true` dan stok <= stok minimum. | P0        |
| INV-009 | Nilai stok WAJIB dihitung dari qty saat ini × harga modal saat ini.                                     | P0        |
| INV-010 | Stok negatif WAJIB ditampilkan dengan warna peringatan, bukan disembunyikan.                            | P0        |
| INV-011 | Produk tanpa lacak stok TIDAK BOLEH muncul di laporan stok dan stok kritis.                             | P0        |
| INV-012 | MVP TIDAK BOLEH memiliki purchase order, penerimaan barang, atau supplier.                              | P0        |
| INV-013 | Penyesuaian stok TIDAK BOLEH mengubah harga modal produk secara otomatis.                               | P0        |
| INV-014 | Restock dicatat sebagai penyesuaian stok dan pengeluaran terpisah jika ada uang keluar.                 | P0        |

**Acceptance Criteria Modul INV**

- Menjual 2 pcs dari stok 10 menghasilkan stok 8 dan mutasi -2.
- Meretur 1 pcs menghasilkan stok 9 dan mutasi +1.
- Penyesuaian keluar 3 pcs dengan alasan rusak menghasilkan stok berkurang 3 dan tercatat di ledger.
- Produk tanpa lacak stok tidak muncul di stok kritis meskipun stok internal 0.
- Stok -1 tampil sebagai peringatan, bukan error.

---

### 10.7 TXN — Transaksi

| ID      | Requirement                                                                                       | Prioritas |
| ------- | ------------------------------------------------------------------------------------------------- | --------- |
| TXN-001 | Riwayat transaksi WAJIB menampilkan nomor, waktu, total, metode, dan status.                      | P0        |
| TXN-002 | Riwayat WAJIB bisa difilter tanggal, metode pembayaran, dan status retur.                         | P0        |
| TXN-003 | Riwayat WAJIB bisa dicari berdasarkan nomor transaksi.                                            | P0        |
| TXN-004 | Detail transaksi WAJIB menampilkan item, qty, harga, diskon, total, pembayaran, dan status retur. | P0        |
| TXN-005 | Struk WAJIB bisa dibuka dan dibagikan ulang dari detail transaksi.                                | P0        |
| TXN-006 | Status transaksi: `paid`, `partially_returned`, `fully_returned`.                                 | P0        |
| TXN-007 | Transaksi TIDAK BOLEH diedit atau dihapus.                                                        | P0        |
| TXN-008 | Transaksi yang sudah diretur penuh tetap tampil di riwayat.                                       | P0        |
| TXN-009 | Detail transaksi WAJIB menampilkan daftar retur yang terkait.                                     | P0        |

**Aturan Status**

1. `paid`: belum ada retur.
2. `partially_returned`: ada retur, tetapi qty yang diretur belum mencakup seluruh qty transaksi.
3. `fully_returned`: seluruh qty transaksi sudah diretur.

---

### 10.8 RET — Retur dan Refund

| ID      | Requirement                                                                                                                    | Prioritas |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ | --------- |
| RET-001 | Retur WAJIB dimulai dari detail transaksi.                                                                                     | P0        |
| RET-002 | Pemilik WAJIB bisa memilih item dan qty yang diretur.                                                                          | P0        |
| RET-003 | Qty retur WAJIB > 0 dan <= qty tersisa yang bisa diretur.                                                                      | P0        |
| RET-004 | Sistem WAJIB menghitung refund setelah diskon, bukan harga kotor.                                                              | P0        |
| RET-005 | Stok WAJIB bertambah untuk produk yang dilacak.                                                                                | P0        |
| RET-006 | Refund memakai metode pembayaran asal transaksi.                                                                               | P0        |
| RET-007 | Retur WAJIB menyimpan nomor retur, tanggal, item, qty, refund, dan alasan.                                                     | P0        |
| RET-008 | Struk retur WAJIB bisa dibagikan sebagai PNG dan teks.                                                                         | P0        |
| RET-009 | Retur BOLEH dilakukan berkali-kali sampai qty transaksi habis.                                                                 | P0        |
| RET-010 | Setelah retur, status transaksi WAJIB diperbarui otomatis.                                                                     | P0        |
| RET-011 | Alasan retur bersifat opsional, maksimal 200 karakter.                                                                         | P0        |
| RET-012 | Refund dihitung pada tanggal retur dan memengaruhi tutup buku tanggal retur.                                                   | P0        |
| RET-013 | Produk tanpa lacak stok tetap bisa diretur tanpa mutasi stok.                                                                  | P0        |
| RET-014 | Retur TIDAK BOLEH mengubah diskon transaksi asli.                                                                              | P0        |
| RET-015 | Refund item terakhir WAJIB menghabiskan sisa nilai refundable secara tepat agar tidak ada selisih pembulatan.                  | P0        |
| RET-016 | Retur TIDAK BOLEH dilakukan pada transaksi yang sudah `fully_returned`.                                                        | P0        |
| RET-017 | Struk retur WAJIB memuat nama usaha, nomor retur, nomor transaksi asal, tanggal, item, qty, refund, metode refund, dan footer. | P0        |

**Catatan implementasi M2:** alasan retur disimpan di `returns.reason`; `returns.note` selalu `null`. Baris item struk penjualan menampilkan qty × harga satuan sebelum diskon. Diskon transaksi tampil sebagai satu baris agregat. Porsi diskon per item tetap disimpan di `transaction_items.discount_share` dan terlihat di detail transaksi.

**Algoritma Refund**

Untuk setiap item transaksi:

1. `line_total` = nilai item setelah porsi diskon.
2. `remaining_qty` = qty terjual - qty sudah diretur.
3. `remaining_refundable` = `line_total` - total refund item sebelumnya.
4. Jika qty retur = `remaining_qty`, refund = `remaining_refundable`.
5. Jika bukan, refund = `min(remaining_refundable, round(line_total × qty_retur / qty_terjual))`.
6. COGS refund dihitung dengan cara yang sama dari `line_cost`, lalu disimpan di `return_items.cost_refund`.

**Acceptance Criteria Modul RET**

- Transaksi 2 item dengan diskon 10.000 diretur 1 item; refund memakai harga item setelah porsi diskon.
- Retur 1 dari 3 pcs menghasilkan refund sepertiga nilai item setelah diskon.
- Retur 2 kali pada item yang sama tidak bisa melebihi qty terjual.
- Retur terakhir menghasilkan total refund tepat sama dengan nilai item.
- Retur tunai menambah kas keluar pada tanggal retur.
- Retur QRIS tidak mengurangi kas tunai.

---

### 10.9 EXP — Pengeluaran

| ID      | Requirement                                                                                                                                                                  | Prioritas |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| EXP-001 | Daftar pengeluaran WAJIB menampilkan tanggal, kategori, nominal, metode, dan catatan. Pengeluaran yang sudah dihapus TIDAK BOLEH ditampilkan.                                | P0        |
| EXP-002 | Daftar WAJIB bisa difilter tanggal, kategori, dan metode.                                                                                                                    | P0        |
| EXP-003 | Pemilik WAJIB bisa menambah pengeluaran.                                                                                                                                     | P0        |
| EXP-004 | Pemilik WAJIB bisa mengubah pengeluaran.                                                                                                                                     | P0        |
| EXP-005 | Pemilik WAJIB bisa menghapus pengeluaran dengan konfirmasi.                                                                                                                  | P0        |
| EXP-006 | Field pengeluaran: tanggal, kategori, nominal, metode tunai/non-tunai, catatan opsional.                                                                                     | P0        |
| EXP-007 | Nominal WAJIB > 0.                                                                                                                                                           | P0        |
| EXP-008 | Tanggal TIDAK BOLEH di masa depan.                                                                                                                                           | P0        |
| EXP-009 | Kategori bawaan: Pembelian stok, Operasional, Prive, Lainnya.                                                                                                                | P0        |
| EXP-010 | Pemilik WAJIB bisa menambah kategori pengeluaran. Empat kategori default TIDAK BOLEH dihapus dan BOLEH diubah namanya.                                                     | P0        |
| EXP-011 | Kategori pengeluaran yang masih dipakai — termasuk oleh pengeluaran yang sudah dihapus — TIDAK BOLEH dihapus.                                                                | P0        |
| EXP-012 | Pengeluaran tunai WAJIB mengurangi kas seharusnya.                                                                                                                           | P0        |
| EXP-013 | Pengeluaran non-tunai TIDAK BOLEH mengurangi kas tunai.                                                                                                                      | P0        |
| EXP-014 | Pengeluaran "Pembelian stok" TIDAK BOLEH menambah HPP.                                                                                                                       | P0        |
| EXP-015 | Pengeluaran BOLEH diedit atau dihapus setelah tutup buku; tutup ulang memperbarui snapshot.                                                                                  | P0        |
| EXP-016 | MVP TIDAK BOLEH menyimpan foto nota.                                                                                                                                         | P0        |
| EXP-017 | Tanggal pengeluaran yang sudah tercakup dalam snapshot tutup buku TIDAK BOLEH diubah. Nominal, kategori, metode, dan catatan masih boleh diubah dan snapshot ditandai usang. | P0        |

**Acceptance Criteria Modul EXP**

- Menambah pengeluaran tunai 20.000 menurunkan kas seharusnya 20.000.
- Pengeluaran transfer tidak mengubah kas tunai.
- Nominal 0 ditolak.
- Menghapus pengeluaran mengembalikan kas seharusnya.
- Kategori yang dipakai tidak bisa dihapus.

---

### 10.10 CLOSE — Tutup Buku Harian

| ID        | Requirement                                                                                                                                                                                                         | Prioritas |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| CLOSE-001 | Layar tutup buku WAJIB menampilkan rekap tanggal yang dipilih.                                                                                                                                                      | P0        |
| CLOSE-002 | Tanggal tutup buku default hari ini. Tanggal yang bisa dipilih: hari ini, tanggal setelah tutup buku terakhir, atau tanggal yang sudah memiliki snapshot untuk tutup ulang. Tanggal masa depan TIDAK BOLEH dipilih. | P0        |
| CLOSE-003 | Kas awal WAJIB terisi otomatis dari kas fisik aktual tutup buku terakhir sebelum tanggal tersebut.                                                                                                                  | P0        |
| CLOSE-004 | Kas awal BOLEH diedit sebelum snapshot disimpan.                                                                                                                                                                    | P0        |
| CLOSE-005 | Rekap WAJIB menampilkan penjualan tunai, penjualan non-tunai, refund tunai, refund non-tunai, pengeluaran tunai, dan pengeluaran non-tunai.                                                                         | P0        |
| CLOSE-006 | Kas seharusnya WAJIB dihitung dengan BR-023.                                                                                                                                                                        | P0        |
| CLOSE-007 | Pemilik WAJIB memasukkan kas fisik aktual.                                                                                                                                                                          | P0        |
| CLOSE-008 | Selisih WAJIB dihitung sebagai kas fisik - kas seharusnya.                                                                                                                                                          | P0        |
| CLOSE-009 | Snapshot WAJIB menyimpan seluruh komponen, selisih, catatan, dan waktu tutup.                                                                                                                                       | P0        |
| CLOSE-010 | Tutup ulang pada tanggal yang sama WAJIB meminta konfirmasi dan menimpa snapshot aktif.                                                                                                                             | P0        |
| CLOSE-011 | Jika ada transaksi atau retur yang dibuat setelah `closed_at`, atau pengeluaran yang dibuat/diubah/dihapus setelah `closed_at` pada tanggal tersebut, snapshot WAJIB ditandai usang. Status usang dihitung per tanggal dari timestamp mutasi, bukan dari `last_write_at` global. | P0        |
| CLOSE-012 | Riwayat tutup buku WAJIB menampilkan tanggal, kas seharusnya, kas fisik, selisih, dan status.                                                                                                                       | P0        |
| CLOSE-013 | Rekap tutup buku WAJIB bisa dibagikan sebagai PNG dan teks.                                                                                                                                                         | P0        |
| CLOSE-014 | Tutup buku TIDAK BOLEH mengunci transaksi atau mengubah data transaksi.                                                                                                                                             | P0        |
| CLOSE-015 | Kas awal default 0 dan bisa diedit jika belum ada tutup buku sebelumnya.                                                                                                                                            | P0        |
| CLOSE-016 | Tutup buku BOLEH dilakukan meskipun tidak ada transaksi pada tanggal tersebut.                                                                                                                                      | P0        |
| CLOSE-017 | Catatan tutup buku opsional, maksimal 200 karakter.                                                                                                                                                                 | P0        |

**Rumus Tutup Buku**

```text
penjualan_tunai     = Σ total transaksi tunai pada tanggal D
penjualan_non_tunai = Σ total transaksi QRIS/transfer pada tanggal D
refund_tunai        = Σ total_refund retur tunai pada tanggal D
refund_non_tunai    = Σ total_refund retur non-tunai pada tanggal D
pengeluaran_tunai   = Σ nominal pengeluaran tunai pada tanggal D
pengeluaran_non_tunai = Σ nominal pengeluaran non-tunai pada tanggal D

kas_seharusnya = kas_awal + penjualan_tunai - pengeluaran_tunai - refund_tunai
selisih        = kas_fisik - kas_seharusnya
```

**Acceptance Criteria Modul CLOSE**

- Kas awal 100.000, penjualan tunai 200.000, pengeluaran tunai 50.000, refund tunai 10.000 menghasilkan kas seharusnya 240.000.
- Kas fisik 235.000 menghasilkan selisih -5.000.
- Transaksi tunai baru setelah tutup membuat status snapshot usang.
- Tutup ulang memperbarui snapshot dan menghilangkan status usang.
- Tutup buku tidak menghalangi transaksi berikutnya.
- Penjualan non-tunai tidak masuk perhitungan kas fisik.

---

### 10.11 RPT — Laporan

| ID      | Requirement                                                                                                                                                                                                                                                                              | Prioritas |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| RPT-001 | Tab Laporan WAJIB memiliki hub lima laporan inti.                                                                                                                                                                                                                                        | P0        |
| RPT-002 | Laporan Ringkasan WAJIB menampilkan omzet kotor, diskon, omzet bersih, retur, penjualan neto, HPP, laba kotor, pengeluaran, jumlah transaksi, dan rata-rata transaksi.                                                                                                                   | P0        |
| RPT-003 | Laporan Riwayat Transaksi WAJIB menampilkan daftar transaksi dan total periode.                                                                                                                                                                                                          | P0        |
| RPT-004 | Laporan Penjualan Produk WAJIB menampilkan qty terjual, qty retur, qty neto, penjualan neto, HPP, dan laba kotor per produk.                                                                                                                                                             | P0        |
| RPT-005 | Laporan Stok WAJIB menampilkan posisi stok pada akhir tanggal terpilih untuk semua produk yang sudah ada pada tanggal tersebut dan dilacak, termasuk produk nonaktif, beserta stok minimum, status kritis, harga modal, dan nilai stok. Status kritis hanya ditandai untuk produk aktif. | P0        |
| RPT-006 | Laporan Pengeluaran WAJIB menampilkan total dan rincian per kategori serta metode. Pengeluaran yang sudah dihapus TIDAK BOLEH dihitung.                                                                                                                                                  | P0        |
| RPT-007 | Semua laporan WAJIB memiliki filter: hari ini, 7 hari terakhir, bulan ini, dan rentang kustom. Laporan stok memakai satu tanggal posisi, bukan rentang agregat: hari ini, 7 hari lalu, awal bulan, atau tanggal kustom.                                                                      | P0        |
| RPT-008 | Rentang tanggal bersifat inklusif dan memakai tanggal lokal.                                                                                                                                                                                                                             | P0        |
| RPT-009 | Laporan WAJIB menampilkan peringatan HPP tidak lengkap jika ada item terjual dengan harga modal 0.                                                                                                                                                                                       | P0        |
| RPT-010 | Laporan produk WAJIB mengurangi qty dan nilai retur pada tanggal retur, bukan tanggal transaksi asal.                                                                                                                                                                                    | P0        |
| RPT-011 | Laporan stok tanggal lampau WAJIB dihitung dari ledger mutasi sampai akhir tanggal tersebut.                                                                                                                                                                                             | P0        |
| RPT-012 | Nilai stok historis memakai harga modal saat ini karena MVP tidak menyimpan riwayat harga modal.                                                                                                                                                                                         | P0        |
| RPT-013 | MVP TIDAK BOLEH menampilkan grafik analitik.                                                                                                                                                                                                                                             | P0        |
| RPT-014 | Laporan dengan data kosong WAJIB menampilkan empty state, bukan angka palsu.                                                                                                                                                                                                             | P0        |
| RPT-015 | Daftar panjang WAJIB dipaginasi atau dimuat bertahap.                                                                                                                                                                                                                                    | P0        |
| RPT-016 | Export CSV/PDF TIDAK BOLEH ada di MVP.                                                                                                                                                                                                                                                   | P0        |

**Rumus Laporan Ringkasan**

```text
omzet_kotor   = Σ subtotal transaksi pada periode
diskon        = Σ diskon transaksi pada periode
omzet_bersih  = omzet_kotor - diskon
retur         = Σ total_refund retur pada periode
penjualan_neto = omzet_bersih - retur
hpp           = Σ line_cost item terjual pada periode - Σ cost_refund retur pada periode
laba_kotor    = penjualan_neto - hpp
pengeluaran   = Σ pengeluaran pada periode
jumlah_transaksi = COUNT transaksi pada periode
rata_rata_transaksi = round(omzet_bersih / jumlah_transaksi) jika jumlah > 0
```

**Arus Kas Laporan Ringkasan**

```text
kas_tunai_bersih     = penjualan_tunai - refund_tunai - pengeluaran_tunai
kas_non_tunai_bersih = penjualan_non_tunai - refund_non_tunai - pengeluaran_non_tunai
```

**Acceptance Criteria Modul RPT**

- Penjualan 100.000 dengan diskon 10.000 menghasilkan omzet bersih 90.000.
- Retur 20.000 di periode yang sama menghasilkan penjualan neto 70.000.
- HPP 50.000 menghasilkan laba kotor 20.000.
- Laporan stok per tanggal lampau tidak memasukkan mutasi setelah tanggal tersebut.
- Filter 7 hari mencakup hari ini dan enam hari sebelumnya.
- Produk dengan harga modal 0 memunculkan peringatan HPP.

---

### 10.12 BKP — Backup dan Restore

| ID      | Requirement                                                                                                                                                                            | Prioritas |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| BKP-001 | Pemilik WAJIB bisa membuat backup manual kapan saja.                                                                                                                                   | P0        |
| BKP-002 | Backup manual WAJIB menghasilkan satu file `.ravika` yang bisa dibagikan atau disimpan.                                                                                                | P0        |
| BKP-003 | Aplikasi WAJIB membuat snapshot otomatis harian pada pembukaan aplikasi pertama hari itu atau sebelum operasi tulis pertama hari itu, jika ada perubahan data sejak snapshot terakhir. | P0        |
| BKP-004 | Aplikasi WAJIB menyimpan maksimal 7 snapshot otomatis terakhir.                                                                                                                        | P0        |
| BKP-005 | Snapshot otomatis TIDAK BOLEH dihitung sebagai backup manual.                                                                                                                          | P0        |
| BKP-006 | Pemilik WAJIB bisa melihat daftar snapshot otomatis beserta waktu dan ukuran.                                                                                                          | P0        |
| BKP-007 | Pemilik WAJIB bisa melakukan restore dari file `.ravika`.                                                                                                                              | P0        |
| BKP-008 | Sebelum restore, aplikasi WAJIB membuat snapshot pengaman data aktif.                                                                                                                  | P0        |
| BKP-009 | Restore WAJIB memvalidasi file, manifest, dan versi schema.                                                                                                                            | P0        |
| BKP-010 | File dengan schema lebih baru dari aplikasi TIDAK BOLEH direstore.                                                                                                                     | P0        |
| BKP-011 | Restore WAJIB meminta konfirmasi yang menyatakan seluruh data aktif akan diganti.                                                                                                      | P0        |
| BKP-012 | Setelah restore, aplikasi WAJIB memuat ulang database dan state aplikasi.                                                                                                              | P0        |
| BKP-013 | Aplikasi WAJIB menampilkan pengingat backup jika backup manual terakhir lebih dari 7 hari atau lebih dari 100 transaksi.                                                               | P0        |
| BKP-014 | File backup WAJIB memuat database dan manifest berisi versi aplikasi, versi schema, waktu backup, nama usaha, jumlah produk, dan jumlah transaksi.                                     | P0        |
| BKP-015 | File backup TIDAK dienkripsi di MVP dan WAJIB menampilkan peringatan keamanan.                                                                                                         | P0        |
| BKP-016 | Jika backup gagal, data aktif TIDAK BOLEH berubah.                                                                                                                                     | P0        |
| BKP-017 | Jika restore gagal, data aktif TIDAK BOLEH berubah.                                                                                                                                    | P0        |
| BKP-018 | Snapshot otomatis SEBAIKNYA dibuat sebelum operasi berisiko: reset data dan restore.                                                                                                   | P0        |

**Acceptance Criteria Modul BKP**

- Backup manual menghasilkan file yang bisa dibagikan.
- Restore file valid mengembalikan produk, transaksi, pengeluaran, dan PIN.
- Restore file rusak ditolak tanpa mengubah data aktif.
- Restore file schema lebih baru ditolak.
- Snapshot otomatis ke-8 menghapus snapshot paling lama.
- Backup berisi 7 snapshot setelah 10 hari pemakaian.
- Data yang direstore mempertahankan nomor transaksi dan relasi retur.

---

## 11. Alur Pengguna Utama

### 11.1 Onboarding Pertama

1. Pengguna membuka aplikasi.
2. Sistem menampilkan wizard langkah 1: nama usaha.
3. Pengguna mengisi nama, lanjut.
4. Sistem menampilkan langkah 2: jenis usaha.
5. Pengguna memilih jenis, lanjut.
6. Sistem menampilkan langkah 3: PIN opsional.
7. Pengguna mengaktifkan PIN dan mengisi dua kali, atau memilih lewati.
8. Sistem menyimpan profil bisnis dan menandai onboarding selesai.
9. Pengguna masuk ke Beranda dengan checklist: tambah produk, transaksi pertama, atur stok minimum, backup pertama.

**Edge case:**

- Aplikasi ditutup di langkah 2; saat dibuka kembali, wizard melanjutkan di langkah 2.
- PIN tidak cocok; tombol lanjut tetap nonaktif.

### 11.2 Menambah Produk

1. Dari Beranda atau tab Produk, pengguna menekan Tambah Produk.
2. Pengguna mengisi nama, harga jual, satuan, dan stok awal.
3. Pengguna mengisi SKU, kategori, harga modal, stok minimum, dan favorit jika perlu.
4. Pengguna menyimpan.
5. Sistem memvalidasi field.
6. Sistem menyimpan produk.
7. Jika stok awal > 0, sistem membuat mutasi `initial`.
8. Produk muncul di daftar dan kasir.

### 11.3 Transaksi Tunai

1. Pengguna membuka tab Kasir.
2. Pengguna mencari atau memilih produk.
3. Pengguna mengatur qty.
4. Pengguna menerapkan diskon transaksi jika perlu.
5. Pengguna menekan Bayar.
6. Pengguna memilih Tunai.
7. Pengguna memasukkan uang diterima.
8. Sistem menampilkan kembalian.
9. Pengguna menekan Konfirmasi.
10. Sistem menyimpan transaksi, item, mutasi stok, dan nomor.
11. Sistem menampilkan struk digital.
12. Pengguna membagikan struk atau menutup preview.
13. Keranjang kosong dan siap untuk transaksi berikutnya.

**Edge case:**

- Stok menjadi negatif: tampilkan peringatan sebelum konfirmasi.
- Uang diterima kurang: tombol konfirmasi nonaktif.
- App ditutup saat menyimpan: tidak ada transaksi setengah jadi.

### 11.4 Transaksi Non-Tunai

1. Langkah 1–5 sama seperti transaksi tunai.
2. Pengguna memilih QRIS atau Transfer.
3. Pengguna mengonfirmasi bahwa pembayaran sudah diterima.
4. Sistem menyimpan transaksi tanpa kembalian.
5. Struk menampilkan metode non-tunai.

### 11.5 Retur Sebagian

1. Pengguna membuka Riwayat Transaksi.
2. Pengguna memilih transaksi.
3. Pengguna menekan Retur.
4. Pengguna memilih item dan qty.
5. Sistem menampilkan estimasi refund.
6. Pengguna menekan Konfirmasi Retur.
7. Sistem menyimpan retur, item retur, mutasi stok masuk, dan nomor retur.
8. Sistem memperbarui status transaksi.
9. Sistem menampilkan struk retur.

**Edge case:**

- Qty retur melebihi sisa: input ditolak.
- Transaksi sudah diretur penuh: tombol retur nonaktif.
- Produk sudah nonaktif: retur tetap bisa dilakukan.

### 11.6 Pengeluaran

1. Pengguna membuka Pengeluaran.
2. Pengguna menekan Tambah.
3. Pengguna memilih tanggal, kategori, mengisi nominal, metode, dan catatan.
4. Pengguna menyimpan.
5. Sistem memvalidasi nominal dan tanggal.
6. Pengeluaran muncul di daftar dan memengaruhi kas jika tunai.

### 11.7 Tutup Buku

1. Pengguna membuka Tutup Buku.
2. Sistem menampilkan rekap tanggal hari ini.
3. Sistem mengisi kas awal dari tutup buku terakhir.
4. Pengguna memeriksa komponen kas.
5. Pengguna memasukkan kas fisik.
6. Sistem menampilkan selisih.
7. Pengguna menambahkan catatan jika perlu.
8. Pengguna menekan Simpan Tutup Buku.
9. Sistem menyimpan snapshot.
10. Sistem menampilkan rekap yang bisa dibagikan.

**Edge case:**

- Tutup buku sudah ada: tombol berubah menjadi Tutup Ulang dan meminta konfirmasi.
- Ada transaksi setelah tutup: status usang dan tombol tutup ulang disarankan.
- Kas fisik kosong: tombol simpan nonaktif.

### 11.8 Backup dan Restore

1. Pengguna membuka Pengaturan > Backup.
2. Pengguna menekan Backup Sekarang.
3. Sistem membuat file `.ravika`.
4. Sistem membuka share sheet Android.
5. Pengguna menyimpan file ke penyimpanan eksternal.
6. Saat restore, pengguna memilih file.
7. Sistem memvalidasi manifest dan schema.
8. Sistem menampilkan konfirmasi destruktif.
9. Sistem membuat snapshot pengaman.
10. Sistem mengganti database.
11. Sistem memuat ulang aplikasi.

---

## 12. Acceptance Criteria End-to-End

| ID     | Skenario              | Given                                         | When                       | Then                                                                 |
| ------ | --------------------- | --------------------------------------------- | -------------------------- | -------------------------------------------------------------------- |
| AC-001 | Onboarding            | Instalasi baru                                | Selesaikan wizard          | Beranda tampil dengan checklist                                      |
| AC-002 | Tambah produk         | Onboarding selesai                            | Tambah produk stok 10      | Produk tampil di kasir, mutasi awal tercatat                         |
| AC-003 | Jual tunai            | Produk stok 10 harga 15.000                   | Jual 2, bayar 50.000       | Total 30.000, kembalian 20.000, stok 8                               |
| AC-004 | Jual non-tunai        | Produk stok 10                                | Jual 1 via QRIS            | Transaksi lunas, tanpa kembalian, stok 9                             |
| AC-005 | Qty desimal           | Produk kg harga 15.000                        | Jual 0,5 kg                | Subtotal 7.500, stok berkurang 500 milli                             |
| AC-006 | Stok negatif          | Produk stok 1                                 | Jual 2                     | Peringatan tampil, transaksi tetap bisa disimpan                     |
| AC-007 | Diskon                | Belanja 100.000                               | Diskon 10%                 | Total 90.000, diskon item berjumlah 10.000                           |
| AC-008 | Retur tunai           | Transaksi tunai 2 item                        | Retur 1 item               | Refund sesuai nilai setelah diskon, stok kembali, kas retur tercatat |
| AC-009 | Retur non-tunai       | Transaksi QRIS                                | Retur sebagian             | Refund non-tunai, kas tunai tidak berubah                            |
| AC-010 | Retur penuh           | Transaksi 2 item                              | Retur semua item           | Status `fully_returned`, tombol retur nonaktif                       |
| AC-011 | Retur berulang        | Transaksi 3 pcs                               | Retur 1, lalu 2            | Total refund tepat, qty tidak melebihi 3                             |
| AC-012 | Laba kotor            | Jual harga 100.000, modal 60.000              | Buka laporan               | HPP 60.000, laba kotor 40.000                                        |
| AC-013 | HPP kosong            | Produk modal 0                                | Jual dan buka laporan      | Peringatan HPP belum lengkap                                         |
| AC-014 | Pengeluaran           | Kas awal 100.000                              | Pengeluaran tunai 20.000   | Kas seharusnya 80.000                                                |
| AC-015 | Tutup buku            | Kas awal 100.000, tunai 50.000, keluar 10.000 | Kas fisik 140.000          | Selisih 0, snapshot tersimpan                                        |
| AC-016 | Selisih kas           | Kas seharusnya 140.000                        | Kas fisik 135.000          | Selisih -5.000                                                       |
| AC-017 | Tutup ulang           | Sudah tutup buku                              | Jual lagi di hari sama     | Status usang, tutup ulang memperbarui snapshot                       |
| AC-018 | Backup                | Data berisi produk/transaksi                  | Backup manual              | File `.ravika` bisa dibagikan                                        |
| AC-019 | Restore               | File backup valid                             | Restore                    | Seluruh data kembali, PIN ikut                                       |
| AC-020 | Restore rusak         | File acak                                     | Restore                    | Ditolak, data aktif tidak berubah                                    |
| AC-021 | PIN                   | PIN aktif                                     | Tutup app 6 menit, buka    | Layar kunci tampil                                                   |
| AC-022 | PIN salah             | PIN aktif                                     | Salah 5 kali               | Percobaan ditahan 30 detik                                           |
| AC-023 | Idempotensi bayar     | Total 50.000                                  | Tap bayar dua kali cepat   | Hanya satu transaksi tersimpan                                       |
| AC-024 | App killed            | Checkout sedang menyimpan                     | Bunuh aplikasi             | Tidak ada transaksi setengah jadi                                    |
| AC-025 | Laporan stok historis | Stok 10, jual 2 kemarin                       | Laporan stok kemarin       | Stok 10                                                              |
| AC-026 | Filter tanggal        | Transaksi 8 hari lalu                         | Filter 7 hari              | Transaksi lama tidak muncul                                          |
| AC-027 | Produk nonaktif       | Produk dinonaktifkan                          | Buka kasir                 | Produk tidak tampil                                                  |
| AC-028 | Kategori dipakai      | Kategori punya produk                         | Hapus kategori             | Ditolak                                                              |
| AC-029 | Struk ulang           | Transaksi lama                                | Buka detail, bagikan struk | Item, qty, harga, diskon, dan total sama dengan snapshot transaksi   |
| AC-030 | Offline               | Mode pesawat                                  | Seluruh alur P0            | Semua fitur tetap berjalan                                           |

---

## 13. Data Model

### 13.1 Prinsip Data

1. SQLite adalah sumber kebenaran data.
2. Zustand hanya menyimpan state UI sementara, seperti keranjang dan filter.
3. Semua ID berupa UUID v4 dalam bentuk teks.
4. Semua timestamp disimpan ISO 8601 UTC.
5. Semua `business_date` disimpan `YYYY-MM-DD` waktu lokal.
6. Semua uang integer rupiah.
7. Semua qty integer milli.
8. Soft delete memakai `deleted_at` hanya untuk entitas yang membutuhkannya. Transaksi tidak pernah dihapus.

### 13.2 Entitas

#### `business_profile`

Singleton, satu baris.

| Field            | Tipe       | Aturan                 |
| ---------------- | ---------- | ---------------------- |
| `id`             | INTEGER PK | Selalu 1               |
| `name`           | TEXT       | Wajib, 1–100           |
| `business_type`  | TEXT       | Enum                   |
| `address`        | TEXT NULL  | Opsional               |
| `phone`          | TEXT NULL  | Opsional               |
| `receipt_footer` | TEXT       | Default "Terima kasih" |
| `created_at`     | TEXT       | ISO UTC                |
| `updated_at`     | TEXT       | ISO UTC                |

#### `app_settings`

Key-value untuk konfigurasi aplikasi.

| Field        | Tipe    | Aturan            |
| ------------ | ------- | ----------------- |
| `key`        | TEXT PK | Nama setting      |
| `value`      | TEXT    | Nilai JSON/string |
| `updated_at` | TEXT    | ISO UTC           |

Setting minimum:

- `onboarding_completed`
- `onboarding_step`
- `pin_enabled`
- `pin_hash`
- `pin_salt`
- `last_manual_backup_at`
- `last_snapshot_date`
- `last_closed_business_date`

#### `categories`

| Field        | Tipe    | Aturan                |
| ------------ | ------- | --------------------- |
| `id`         | TEXT PK | UUID                  |
| `name`       | TEXT    | Unik case-insensitive |
| `created_at` | TEXT    | ISO UTC               |
| `updated_at` | TEXT    | ISO UTC               |

#### `products`

| Field             | Tipe      | Aturan                           |
| ----------------- | --------- | -------------------------------- |
| `id`              | TEXT PK   | UUID                             |
| `name`            | TEXT      | Wajib                            |
| `sku`             | TEXT NULL | Unik case-insensitive jika diisi |
| `category_id`     | TEXT NULL | FK categories                    |
| `sell_price`      | INTEGER   | >= 0                             |
| `cost_price`      | INTEGER   | >= 0, default 0                  |
| `unit`            | TEXT      | Default "pcs"                    |
| `track_stock`     | INTEGER   | 0/1, default 1                   |
| `stock_milli`     | INTEGER   | Default 0                        |
| `min_stock_milli` | INTEGER   | >= 0, default 0                  |
| `is_favorite`     | INTEGER   | 0/1                              |
| `is_active`       | INTEGER   | 0/1, default 1                   |
| `created_at`      | TEXT      | ISO UTC                          |
| `updated_at`      | TEXT      | ISO UTC                          |

#### `transactions`

| Field             | Tipe         | Aturan                                       |
| ----------------- | ------------ | -------------------------------------------- |
| `id`              | TEXT PK      | UUID                                         |
| `number`          | TEXT         | Unik                                         |
| `business_date`   | TEXT         | `YYYY-MM-DD`                                 |
| `created_at`      | TEXT         | ISO UTC                                      |
| `subtotal`        | INTEGER      | >= 0                                         |
| `discount_type`   | TEXT NULL    | `nominal`/`percent`                          |
| `discount_value`  | INTEGER      | >= 0                                         |
| `discount_amount` | INTEGER      | >= 0                                         |
| `total`           | INTEGER      | >= 0                                         |
| `payment_method`  | TEXT         | `cash`/`qris`/`transfer`                     |
| `cash_received`   | INTEGER NULL | Wajib untuk cash                             |
| `change_amount`   | INTEGER      | >= 0                                         |
| `cost_total`      | INTEGER      | >= 0                                         |
| `status`          | TEXT         | `paid`/`partially_returned`/`fully_returned` |
| `item_count`      | INTEGER      | Jumlah baris item                            |

#### `transaction_items`

| Field                | Tipe      | Aturan          |
| -------------------- | --------- | --------------- |
| `id`                 | TEXT PK   | UUID            |
| `transaction_id`     | TEXT      | FK transactions |
| `product_id`         | TEXT NULL | FK products     |
| `product_name`       | TEXT      | Snapshot        |
| `sku`                | TEXT NULL | Snapshot        |
| `unit`               | TEXT      | Snapshot        |
| `qty_milli`          | INTEGER   | > 0             |
| `unit_price`         | INTEGER   | >= 0            |
| `line_subtotal`      | INTEGER   | >= 0            |
| `discount_share`     | INTEGER   | >= 0            |
| `line_total`         | INTEGER   | >= 0            |
| `unit_cost`          | INTEGER   | >= 0            |
| `line_cost`          | INTEGER   | >= 0            |
| `returned_qty_milli` | INTEGER   | Default 0       |
| `refunded_amount`    | INTEGER   | Default 0       |
| `refunded_cost`      | INTEGER   | Default 0       |

#### `returns`

| Field               | Tipe      | Aturan                  |
| ------------------- | --------- | ----------------------- |
| `id`                | TEXT PK   | UUID                    |
| `number`            | TEXT      | Unik                    |
| `transaction_id`    | TEXT      | FK transactions         |
| `business_date`     | TEXT      | Tanggal retur           |
| `created_at`        | TEXT      | ISO UTC                 |
| `refund_method`     | TEXT      | Sama dengan metode asal |
| `total_refund`      | INTEGER   | >= 0                    |
| `total_cost_refund` | INTEGER   | >= 0                    |
| `reason`            | TEXT NULL | Opsional                |
| `note`              | TEXT NULL | Opsional                |

#### `return_items`

| Field                 | Tipe      | Aturan               |
| --------------------- | --------- | -------------------- |
| `id`                  | TEXT PK   | UUID                 |
| `return_id`           | TEXT      | FK returns           |
| `transaction_item_id` | TEXT      | FK transaction_items |
| `product_id`          | TEXT NULL | FK products          |
| `qty_milli`           | INTEGER   | > 0                  |
| `refund_amount`       | INTEGER   | >= 0                 |
| `cost_refund`         | INTEGER   | >= 0                 |

#### `stock_movements`

| Field                | Tipe      | Aturan                                                     |
| -------------------- | --------- | ---------------------------------------------------------- |
| `id`                 | TEXT PK   | UUID                                                       |
| `product_id`         | TEXT      | FK products                                                |
| `type`               | TEXT      | `sale`/`return`/`adjustment_in`/`adjustment_out`/`initial` |
| `qty_change_milli`   | INTEGER   | Boleh negatif                                              |
| `stock_before_milli` | INTEGER   | Stok sebelum mutasi                                        |
| `stock_after_milli`  | INTEGER   | Stok setelah mutasi                                        |
| `reference_type`     | TEXT NULL | `transaction`/`return`/`adjustment`                        |
| `reference_id`       | TEXT NULL | ID referensi                                               |
| `reason`             | TEXT NULL | Alasan penyesuaian                                         |
| `note`               | TEXT NULL | Catatan                                                    |
| `business_date`      | TEXT      | `YYYY-MM-DD`                                               |
| `created_at`         | TEXT      | ISO UTC                                                    |

#### `expense_categories`

| Field        | Tipe    | Aturan                |
| ------------ | ------- | --------------------- |
| `id`         | TEXT PK | UUID                  |
| `name`       | TEXT    | Unik case-insensitive |
| `is_default` | INTEGER | 0/1                   |

Seed: Pembelian stok, Operasional, Prive, Lainnya.

#### `expenses`

| Field            | Tipe      | Aturan                |
| ---------------- | --------- | --------------------- |
| `id`             | TEXT PK   | UUID                  |
| `business_date`  | TEXT      | `YYYY-MM-DD`          |
| `category_id`    | TEXT      | FK expense_categories |
| `amount`         | INTEGER   | > 0                   |
| `payment_method` | TEXT      | `cash`/`non_cash`     |
| `note`           | TEXT NULL | Opsional              |
| `created_at`     | TEXT      | ISO UTC               |
| `updated_at`     | TEXT      | ISO UTC               |
| `deleted_at`     | TEXT NULL | Soft delete           |

#### `daily_closes`

| Field               | Tipe      | Aturan        |
| ------------------- | --------- | ------------- |
| `id`                | TEXT PK   | UUID          |
| `business_date`     | TEXT      | Unik          |
| `opening_cash`      | INTEGER   | >= 0          |
| `cash_sales`        | INTEGER   | >= 0          |
| `non_cash_sales`    | INTEGER   | >= 0          |
| `cash_refunds`      | INTEGER   | >= 0          |
| `non_cash_refunds`  | INTEGER   | >= 0          |
| `cash_expenses`     | INTEGER   | >= 0          |
| `non_cash_expenses` | INTEGER   | >= 0          |
| `expected_cash`     | INTEGER   | >= 0          |
| `actual_cash`       | INTEGER   | >= 0          |
| `difference`        | INTEGER   | Boleh negatif |
| `note`              | TEXT NULL | Opsional      |
| `closed_at`         | TEXT      | ISO UTC       |
| `updated_at`        | TEXT      | ISO UTC       |

#### `schema_migrations`

| Field        | Tipe       | Aturan       |
| ------------ | ---------- | ------------ |
| `version`    | INTEGER PK | Versi schema |
| `applied_at` | TEXT       | ISO UTC      |

### 13.3 Invariant Data

1. `transactions.total = transactions.subtotal - transactions.discount_amount`.
2. Jumlah `transaction_items.line_total` = `transactions.total`.
3. Jumlah `transaction_items.discount_share` = `transactions.discount_amount`.
4. `transaction_items.line_subtotal = round(unit_price × qty_milli / 1000)`.
5. `transaction_items.line_total = line_subtotal - discount_share`.
6. `transaction_items.line_cost = round(unit_cost × qty_milli / 1000)`.
7. `transactions.cost_total` = jumlah `transaction_items.line_cost`.
8. Untuk transaksi tunai: `cash_received >= total` dan `change_amount = cash_received - total`.
9. Untuk transaksi non-tunai: `cash_received IS NULL` dan `change_amount = 0`.
10. `returned_qty_milli <= qty_milli` per item.
11. `refunded_amount <= line_total` per item.
12. `refunded_cost <= line_cost` per item.
13. `stock_movements.stock_after_milli` = `stock_before_milli` + `qty_change_milli`.
14. `daily_closes.expected_cash` sesuai rumus BR-023.
15. `daily_closes.difference = actual_cash - expected_cash`.
16. Tidak ada dua transaksi dengan nomor sama.
17. Tidak ada dua produk dengan SKU sama tanpa membedakan huruf besar/kecil.
18. `transaction_items.discount_share <= transaction_items.line_subtotal`.
19. `transactions.item_count` = jumlah baris `transaction_items` milik transaksi.
20. `products.stock_milli` = `stock_after_milli` dari mutasi terakhir produk.
21. `returns.total_refund` = jumlah `return_items.refund_amount`.
22. `returns.total_cost_refund` = jumlah `return_items.cost_refund`.
23. `expenses.deleted_at` tidak null berarti pengeluaran dikecualikan dari laporan dan kas.

### 13.4 Indeks Minimum

| Tabel              | Indeks                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------- |
| products           | `sku` unik parsial case-insensitive, `name`, `category_id`, `(is_active, is_favorite)` |
| categories         | `name` unik case-insensitive                                                           |
| expense_categories | `name` unik case-insensitive                                                           |
| transactions       | `number` unik, `(business_date, created_at)`, `payment_method`, `status`               |
| transaction_items  | `transaction_id`, `product_id`                                                         |
| returns            | `number` unik, `transaction_id`, `business_date`                                       |
| return_items       | `return_id`, `transaction_item_id`, `product_id`                                       |
| stock_movements    | `(product_id, created_at)`, `(business_date, type)`                                    |
| expenses           | `(business_date, category_id)`, `payment_method`                                       |
| daily_closes       | `business_date` unik                                                                   |

### 13.5 Seed Data

Saat database dibuat:

1. `business_profile` kosong.
2. `app_settings` berisi default.
3. `expense_categories` berisi empat kategori bawaan.
4. Tidak ada produk, kategori produk, transaksi, atau pengeluaran contoh.

### 13.6 Retensi Data

- Transaksi, retur, mutasi stok, dan tutup buku disimpan selamanya sampai reset data.
- Pengeluaran memakai soft delete agar audit tetap ada.
- Snapshot otomatis disimpan maksimal 7 file.
- Backup manual dikelola pengguna di luar aplikasi.

---

## 14. Non-Functional Requirements

### 14.1 Platform dan Kompatibilitas

| ID      | Requirement                                                            |
| ------- | ---------------------------------------------------------------------- |
| NFR-001 | Aplikasi WAJIB berjalan di Android 7+ sesuai dukungan Expo SDK 57.     |
| NFR-002 | Target pengujian utama: Android 9 dengan RAM 2GB dan Android 14.       |
| NFR-003 | Orientasi dikunci portrait.                                            |
| NFR-004 | Aplikasi WAJIB mengikuti compileSdk/targetSdk Expo SDK 57, yaitu 36.   |
| NFR-005 | Aplikasi TIDAK BOLEH membutuhkan layanan Google Play untuk fitur inti. |
| NFR-006 | Ukuran aplikasi SEBAIKNYA tetap wajar untuk perangkat 2GB.             |

### 14.2 Performa

| ID      | Target                                                     |
| ------- | ---------------------------------------------------------- |
| NFR-007 | Cold start < 3 detik pada perangkat uji utama.             |
| NFR-008 | Pencarian 10.000 produk < 300 ms p95.                      |
| NFR-009 | Tambah ke keranjang < 100 ms.                              |
| NFR-010 | Simpan transaksi < 500 ms p95.                             |
| NFR-011 | Laporan 100.000 transaksi < 2 detik.                       |
| NFR-012 | Backup 100.000 transaksi < 5 detik.                        |
| NFR-013 | Daftar produk dan transaksi memakai virtualisasi/paginasi. |
| NFR-014 | Tidak ada query tanpa indeks pada jalur kasir dan laporan. |

### 14.3 Keandalan

| ID      | Requirement                                                                             |
| ------- | --------------------------------------------------------------------------------------- |
| NFR-015 | Checkout, retur, penyesuaian stok, dan tutup buku WAJIB atomik.                         |
| NFR-016 | Aplikasi TIDAK BOLEH kehilangan transaksi yang sudah menampilkan status berhasil.       |
| NFR-017 | Database WAJIB memakai WAL dan foreign key.                                             |
| NFR-018 | Migrasi schema WAJIB versioned dan idempotent.                                          |
| NFR-019 | Aplikasi WAJIB menangani database penuh atau penyimpanan habis dengan pesan yang jelas. |
| NFR-020 | Restore yang gagal TIDAK BOLEH merusak database aktif.                                  |

### 14.4 Keamanan dan Privasi

| ID      | Requirement                                                                                     |
| ------- | ----------------------------------------------------------------------------------------------- |
| NFR-021 | PIN TIDAK BOLEH disimpan plaintext. Gunakan hash dengan salt dan KDF yang tersedia di platform. |
| NFR-022 | Database SQLite TIDAK dienkripsi di MVP, dan keterbatasan ini WAJIB dijelaskan di UI.           |
| NFR-023 | File backup TIDAK dienkripsi di MVP, dan UI WAJIB memperingatkan agar file disimpan aman.       |
| NFR-024 | Aplikasi TIDAK BOLEH mengirim data ke server mana pun.                                          |
| NFR-025 | Aplikasi TIDAK BOLEH memuat iklan atau tracker.                                                 |
| NFR-026 | Data WAJIB tetap berada di perangkat kecuali pengguna membagikan struk atau backup.             |
| NFR-027 | Layar struk TIDAK BOLEH menampilkan harga modal.                                                |
| NFR-028 | Harga modal hanya tampil di modul produk dan laporan laba.                                      |

### 14.5 Usability dan Aksesibilitas

| ID      | Requirement                                                                    |
| ------- | ------------------------------------------------------------------------------ |
| NFR-029 | Touch target minimum 44dp.                                                     |
| NFR-030 | Kontras teks memenuhi WCAG AA.                                                 |
| NFR-031 | Status TIDAK BOLEH dibedakan hanya dengan warna; gunakan teks/ikon.            |
| NFR-032 | Semua tombol ikon WAJIB memiliki label aksesibilitas.                          |
| NFR-033 | Layout WAJIB tetap terbaca saat font scaling sistem diperbesar.                |
| NFR-034 | Angka uang memakai format `1.234.567`; qty desimal memakai koma, contoh `0,5`. |
| NFR-035 | Input qty menerima koma dan titik sebagai desimal.                             |
| NFR-036 | Empty state WAJIB memberi aksi berikutnya, bukan hanya teks kosong.            |
| NFR-037 | Aksi destruktif WAJIB memakai konfirmasi eksplisit.                            |
| NFR-038 | Light mode WAJIB berfungsi. Dark mode SEBAIKNYA mengikuti tema sistem.         |

### 14.6 Lokalisasi

| ID      | Requirement                                          |
| ------- | ---------------------------------------------------- |
| NFR-039 | Bahasa aplikasi Indonesia.                           |
| NFR-040 | Mata uang IDR, tanpa desimal.                        |
| NFR-041 | Format tanggal `dd MMM yyyy` dalam bahasa Indonesia. |
| NFR-042 | Format waktu 24 jam.                                 |
| NFR-043 | Zona waktu mengikuti perangkat.                      |
| NFR-044 | Tidak ada multi-bahasa di MVP.                       |

### 14.7 Maintainability

| ID      | Requirement                                                                                  |
| ------- | -------------------------------------------------------------------------------------------- |
| NFR-045 | Akses SQLite WAJIB terpusat di lapisan repository/service, bukan langsung dari komponen UI.  |
| NFR-046 | Rumus uang, diskon, retur, dan tutup buku WAJIB memiliki unit test.                          |
| NFR-047 | Migrasi WAJIB diuji dari database kosong dan dari versi sebelumnya.                          |
| NFR-048 | Kode WAJIB lolos lint dan typecheck sebelum dianggap selesai.                                |
| NFR-049 | Nama tabel/kolom memakai `snake_case`; kode TypeScript memakai `camelCase`.                  |
| NFR-050 | Jangan menambah dependency baru tanpa kebutuhan P0 yang jelas.                               |
| NFR-051 | Aplikasi TIDAK BOLEH meminta izin kamera, lokasi, kontak, atau mikrofon di MVP.              |
| NFR-052 | Izin penyimpanan hanya dipakai saat backup/restore melalui share sheet atau document picker. |

---

## 15. Error Handling dan Edge Cases

| ID      | Skenario                                            | Perilaku Wajib                                                                                             |
| ------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| ERR-001 | Database gagal menulis saat checkout                | Rollback total, keranjang tetap ada, tampilkan error                                                       |
| ERR-002 | Aplikasi dibunuh saat checkout                      | Tidak ada transaksi setengah jadi                                                                          |
| ERR-003 | Penyimpanan penuh saat backup                       | Backup gagal, data aktif aman, tampilkan saran hapus snapshot                                              |
| ERR-004 | File restore rusak                                  | Tolak, data aktif tidak berubah                                                                            |
| ERR-005 | File restore schema lebih baru                      | Tolak dengan pesan versi tidak didukung                                                                    |
| ERR-006 | Produk dihapus saat ada di keranjang                | Checkout gagal dengan pesan produk tidak tersedia                                                          |
| ERR-007 | Harga produk berubah saat ada di keranjang          | Keranjang memakai harga snapshot saat produk ditambahkan; perubahan harga tidak mengubah item di keranjang |
| ERR-008 | Stok menjadi negatif                                | Peringatan, tetap boleh lanjut                                                                             |
| ERR-009 | Qty retur melebihi sisa                             | Input ditolak                                                                                              |
| ERR-010 | Diskon melebihi subtotal                            | Tombol simpan nonaktif                                                                                     |
| ERR-011 | Uang tunai kurang                                   | Tombol konfirmasi nonaktif                                                                                 |
| ERR-012 | PIN salah berulang                                  | Cooldown 30 detik setelah 5 kali                                                                           |
| ERR-013 | Tanggal perangkat berubah mundur                    | Data mengikuti tanggal perangkat; tidak ada koreksi otomatis                                               |
| ERR-014 | Share struk gagal                                   | Transaksi tetap tersimpan; struk bisa dibuka ulang                                                         |
| ERR-015 | Kategori dihapus saat dipakai                       | Ditolak                                                                                                    |
| ERR-016 | SKU duplikat                                        | Ditolak dengan pesan                                                                                       |
| ERR-017 | Nama produk kosong                                  | Ditolak                                                                                                    |
| ERR-018 | Nominal pengeluaran 0                               | Ditolak                                                                                                    |
| ERR-019 | Tutup buku tanggal masa depan                       | Ditolak                                                                                                    |
| ERR-020 | Restore berhasil tetapi aplikasi gagal memuat ulang | Tampilkan instruksi buka ulang aplikasi; data sudah diganti                                                |

**Aturan Tambahan:**

1. Semua pesan error WAJIB menjelaskan apa yang salah dan langkah berikutnya.
2. Error TIDAK BOLEH menampilkan stack trace ke pengguna.
3. Error TIDAK BOLEH menghapus input form pengguna.
4. Aksi yang gagal TIDAK BOLEH meninggalkan state UI seolah berhasil.

---

## 16. Keamanan, Privasi, dan Backup

### 16.1 Model Ancaman MVP

| Ancaman                | Dampak              | Mitigasi                                 |
| ---------------------- | ------------------- | ---------------------------------------- |
| HP dipegang orang lain | Laporan terlihat    | PIN opsional, auto-lock                  |
| HP hilang/rusak        | Seluruh data hilang | Backup manual + snapshot                 |
| File backup bocor      | Data usaha terbaca  | Peringatan penyimpanan aman; enkripsi P1 |
| Aplikasi dihapus       | Data hilang         | Peringatan di onboarding/pengaturan      |
| Database di-root       | Data terbaca        | Diterima di MVP; enkripsi P1             |
| Salah input transaksi  | Data keuangan salah | Retur, bukan edit                        |

### 16.2 Batasan Keamanan yang Wajib Diungkapkan

1. PIN hanya melindungi akses UI.
2. Database tidak terenkripsi.
3. File backup tidak terenkripsi.
4. Tidak ada enkripsi perangkat dari aplikasi.
5. Tidak ada audit log pengguna karena hanya satu pengguna.

UI pengaturan WAJIB menampilkan peringatan singkat tentang batasan ini.

### 16.3 Backup

- Backup manual adalah tanggung jawab pemilik.
- Aplikasi WAJIB mengingatkan, tetapi TIDAK BOLEH memaksa backup.
- Snapshot otomatis melindungi dari kesalahan aplikasi, bukan dari HP hilang.
- Backup WAJIB memuat database dan manifest.
- Restore WAJIB mengganti seluruh database, bukan menggabungkan.

---

## 17. Metrik dan Kriteria Keluar MVP

### 17.1 Metrik Produk

| Metrik                                       | Target                  |
| -------------------------------------------- | ----------------------- |
| Waktu dari onboarding ke transaksi pertama   | < 10 menit              |
| Hari berturut-turut operasional tanpa kertas | >= 7 hari               |
| Hari dengan tutup buku selesai               | >= 90% hari operasional |
| Backup manual dalam 7 hari pertama           | >= 50% pengguna uji     |
| Restore data dari file valid                 | 100%                    |
| Keluhan kehilangan data                      | 0                       |

### 17.2 Metrik Teknis

| Metrik                                     | Target     |
| ------------------------------------------ | ---------- |
| Crash-free sessions                        | >= 99,5%   |
| Checkout p95                               | <= 500 ms  |
| Pencarian p95                              | <= 300 ms  |
| Laporan p95                                | <= 2 detik |
| Backup sukses                              | >= 99%     |
| Restore sukses file valid                  | 100%       |
| Duplikasi transaksi akibat double tap      | 0          |
| Transaksi setengah jadi akibat force close | 0          |

### 17.3 Kriteria Keluar MVP

MVP dinyatakan siap rilis jika:

1. Seluruh FR P0 implemented.
2. Seluruh AC di Bagian 12 lulus.
3. Unit test rumus uang, diskon, retur, HPP, dan tutup buku lulus.
4. Uji backup/restore round-trip lulus.
5. Uji force close saat checkout tidak menghasilkan data korup.
6. Uji di Android 9 RAM 2GB dan Android 14 lulus.
7. Lint dan typecheck lulus.
8. Tidak ada crash P0 pada alur utama.
9. Struk digital berhasil dibagikan ke WhatsApp.
10. Penjualan qty desimal berhasil.
11. Retur sebagian dan penuh berhasil.
12. Laporan lima inti menampilkan angka yang sesuai dengan fixture uji.

---

## 18. Roadmap

### 18.1 P1 — Grosir dan Kelontong

Fokus: menutup celah operasional grosir.

- master pelanggan,
- master supplier,
- purchase order,
- penerimaan barang,
- utang supplier,
- kasbon pelanggan,
- pembayaran utang/piutang,
- harga grosir bertingkat,
- riwayat belanja pelanggan.

### 18.2 P1 — Operasional dan Data

- scan barcode kamera,
- printer thermal 58mm,
- stock opname,
- parkir transaksi,
- split payment,
- catatan per item,
- diskon per item,
- PPN opsional,
- import/export CSV,
- backup cloud,
- foto produk,
- foto nota,
- pengeluaran berulang,
- enkripsi backup.

### 18.3 P2 — Vertikal

- F&B: meja, tipe pesanan, modifier, dapur,
- jasa: layanan, jadwal, appointment,
- apotek: batch, expiry,
- elektronik: serial, IMEI, garansi,
- loyalty/member,
- multi-outlet,
- transfer stok,
- peran karyawan,
- grafik lanjutan,
- export PDF,
- printer 80mm,
- timbangan digital.

### 18.4 P3 — Platform

- cloud sync,
- QRIS gateway,
- marketplace,
- akuntansi lengkap,
- e-Faktur,
- API publik,
- kiosk,
- franchise,
- AI insight.

---

## 19. Risiko dan Mitigasi

| Risiko                                 | Dampak                       | Mitigasi MVP                                         |
| -------------------------------------- | ---------------------------- | ---------------------------------------------------- |
| Data hilang karena HP rusak            | Fatal                        | Backup manual, snapshot harian, pengingat            |
| Tanpa purchase/utang                   | Grosir butuh buku lain       | P1 grosir; workaround penyesuaian stok + pengeluaran |
| Stok tidak akurat                      | Laporan salah                | Ledger mutasi, stok opname P1, koreksi beralasan     |
| PIN memberi rasa aman berlebih         | Data tetap tidak terenkripsi | Peringatan eksplisit di UI                           |
| Performa HP murah                      | Kasir lambat                 | Indeks, paginasi, virtualisasi, uji 2GB              |
| Pembulatan diskon/retur                | Selisih uang                 | Alokasi diskon deterministik, unit test              |
| Struk digital tidak diterima pelanggan | Adopsi rendah                | Printer thermal P1                                   |
| Scope creep                            | MVP molor                    | P0 freeze, P1 menunggu persetujuan                   |
| Tanggal perangkat salah                | Laporan salah                | Tampilkan tanggal di tutup buku; dokumentasikan      |
| File backup bocor                      | Privasi                      | Peringatan, enkripsi P1                              |
| Restore versi lama                     | Data tidak kompatibel        | Validasi schema + migrasi                            |
| Double tap bayar                       | Transaksi ganda              | Tombol disabled + transaksi atomik                   |

---

## 20. Pertanyaan Terbuka dan Keputusan Ditunda

### 20.1 Pertanyaan Terbuka P0

Tidak ada. Seluruh keputusan yang menghalangi implementasi P0 sudah disetujui di Bagian 7.

### 20.2 Keputusan Ditunda

| Topik                 | Keputusan        | Target |
| --------------------- | ---------------- | ------ |
| Enkripsi backup       | Belum diputuskan | P1     |
| Cloud backup          | Belum diputuskan | P1     |
| Purchase dan utang    | Masuk P1         | P1     |
| Customer dan supplier | Masuk P1         | P1     |
| Barcode kamera        | Masuk P1         | P1     |
| Printer thermal       | Masuk P1         | P1     |
| Pajak                 | Masuk P1         | P1     |
| Varian produk         | Masuk P1/P2      | P1/P2  |
| Multi-outlet          | Masuk P2         | P2     |
| F&B                   | Masuk P2         | P2     |
| Jasa                  | Masuk P2         | P2     |
| Peran karyawan        | Masuk P2         | P2     |
| Grafik dan PDF        | Masuk P2         | P2     |

---

## 21. Definition of Done

Sebuah task dianggap selesai jika:

1. Requirement terkait implemented.
2. Acceptance criteria terkait lulus.
3. Tidak ada regresi pada alur kasir, retur, tutup buku, dan backup.
4. Unit test untuk logika baru ditambahkan.
5. Lint dan typecheck lulus.
6. Diuji di perangkat Android fisik.
7. Tidak ada data yang berubah setengah jalan saat error.
8. ID requirement disebutkan di deskripsi perubahan.

Untuk rilis MVP, Definition of Done di Bagian 17.3 juga berlaku.

---

## 22. Traceability Matrix

| Keputusan                      | Requirement Utama                             |
| ------------------------------ | --------------------------------------------- |
| Retail universal               | Seluruh P0; tidak ada modul vertikal          |
| Operasional tanpa kertas       | DASH, POS, INV, EXP, CLOSE, RPT, BKP          |
| Kas + laba kotor               | RPT-002, RPT-008, BR-018, BR-019, BR-032      |
| Tunai + non-tunai              | POS-012, POS-013, POS-014, EXP-012, CLOSE-006 |
| SKU tunggal                    | PROD-005, PROD-007, PROD-016                  |
| Stok fleksibel                 | INV-007, INV-010, BR-016, BR-017              |
| Struk digital                  | POS-024, POS-025, POS-026                     |
| Backup lokal                   | BKP-001 s/d BKP-018                           |
| Tanpa pelanggan/supplier       | BR-031                                        |
| Retur per item                 | RET-001 s/d RET-016                           |
| Diskon transaksi               | POS-010, POS-011, BR-008, BR-009              |
| PIN opsional                   | SET-005, SET-009 s/d SET-012                  |
| Lima laporan                   | RPT-001 s/d RPT-016                           |
| Pengeluaran sederhana          | EXP-001 s/d EXP-016                           |
| Satuan dan qty desimal         | POS-006, BR-004, NFR-034, NFR-035             |
| Onboarding wizard              | SET-001 s/d SET-004, SET-017                  |
| Ekspansi grosir                | Bagian 18.1                                   |
| Tutup kas fisik                | CLOSE-003 s/d CLOSE-008                       |
| Kasir grid                     | POS-001 s/d POS-004                           |
| Tutup buku snapshot            | CLOSE-009 s/d CLOSE-011, BR-025, BR-026       |
| Portrait                       | NFR-003                                       |
| Struk PNG + teks               | POS-025                                       |
| Retensi 7 snapshot             | BKP-004                                       |
| HPP kosong                     | BR-019, RPT-009                               |
| Edit pengeluaran setelah tutup | EXP-015, BR-025                               |
| Tanpa enkripsi                 | NFR-022, NFR-023, BR-028                      |
| Stok 0 boleh jual              | BR-016, POS-018                               |

---

## 23. Penutup

Dokumen ini mengunci scope MVP RAVIKA POS. Perubahan P0 WAJIB melalui persetujuan pemilik produk dan pembaruan versi dokumen.

Fitur P1 dan seterusnya TIDAK BOLEH dikerjakan atas dasar asumsi. Prioritas berikutnya adalah grosir dan kelontong, karena modul itu menutup celah terbesar dari model retail universal.

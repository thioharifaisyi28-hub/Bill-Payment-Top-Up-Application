<div align="center">

# 💳 BayarKita

**Aplikasi Web Pembayaran Tagihan Multi-Layanan, SPP Kuliah & Top-Up Pulsa/Paket Data**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#)
[![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-059669?style=for-the-badge)](#)

*Fintech-inspired, Mobile-First Excellence, 100% Client-Side SPA tanpa Backend Server.*

[Fitur Utama](#-fitur-utama) • [Cara Menjalankan](#-cara-menjalankan) • [Struktur Proyek](#-struktur-proyek) • [Data Dummy Testing](#-data-dummy-untuk-testing) • [Deploy](#-panduan-deploy)

</div>

---

## 📌 Tentang Proyek

**BayarKita** adalah aplikasi web *Single Page Application (SPA)* sisi klien untuk kebutuhan pembayaran tagihan masyarakat Indonesia. Dibangun dengan pendekatan **Mobile-First** (Fixed Bottom Navigation Bar & *bottom-sheet modal* di perangkat mobile, serta Sidebar adaptif di desktop) dengan dukungan **Dark / Light Mode** dan penyimpanan lokal persisten melalui `localStorage`.

---

## ✨ Fitur Utama

### 1. Dashboard / Beranda
- **Kartu Saldo Simulasi** (`Rp10.000.000` default) lengkap dengan tombol *hide/show* saldo dan modal **Isi Saldo (Simulasi)**.
- **Quick Access Grid** menuju layanan PLN, PDAM, Internet, Seminar/Event, SPP Kuliah, serta Pulsa & Paket Data.
- **Promo Banner Carousel** interaktif dengan *auto-slide* dan navigasi cepat.
- **Ringkasan Aktivitas** menampilkan total transaksi, total pengeluaran, dan 3 transaksi terbaru.

### 2. Bayar Tagihan Umum (PLN, PDAM, Internet, Seminar/Event)
- **Validasi Real-time & On-Submit**:
  - **PLN, PDAM, Internet**: 8–12 digit angka.
  - **Seminar / Event**: 8–12 karakter alfanumerik.
- **Chip Helper (*Coba Nomor Dummy*)**: Pengisian nomor uji coba sekali klik.
- **Simulasi API Call** dengan *loading skeleton* dan detail tagihan lengkap (nama pelanggan, periode/alamat, tagihan pokok, denda keterlambatan, jatuh tempo, serta pemblokiran otomatis jika status sudah `Lunas`).

### 3. Fitur Unggulan: Biaya Kuliah / SPP
- **Mode A — Cek via NIM (12 Digit Angka)**:
  - Menampilkan 6–8 item cicilan satu semester (card list di mobile, tabel responsif di desktop).
  - *Multi-select checkbox* (item berstatus `Lunas` otomatis dinonaktifkan) dengan kalkulasi total real-time di *sticky summary bar*.
- **Mode B — Cek via No. Tagihan (Kode Tagihan)**:
  - Pengecekan langsung kode tagihan spesifik (mis. `986248962486438` — `Tagihan UTS` — `Semester 20252`).
- Status item yang dibayar otomatis berubah menjadi **Lunas** dan tersimpan permanen di `localStorage`.

### 4. Isi Pulsa & Paket Data
- Mendukung **6 Operator Indonesia**: Telkomsel, XL Axiata, Indosat Ooredoo, Tri (3), Smartfren, dan Axis.
- **Auto-Detect Provider** otomatis dari prefix nomor HP (`08xx`, 10–13 digit).
- Pilihan **Pulsa Reguler** (`Rp10.000` – `Rp200.000` + *Custom Input*) dan **Paket Data** populer beserta ringkasan harga sebelum pembayaran.

### 5. Alur Pembayaran (3 Metode) & Struk Digital
1. **Virtual Account (VA)** — Pilihan bank BCA, BNI, Mandiri, BRI + nomor VA unik + tombol Salin.
2. **QRIS Instant** — Render QR Code dinamis (`qrcode.js`) + *countdown timer* `05:00` real-time.
3. **Bayar di Teller / Kasir** — Kode bayar unik + daftar lokasi gerai simulasi (Alfamart, Indomaret, Kantor Pos, Loket BayarKita).
- **Bukti Pembayaran**: Modal struk lengkap dengan tombol **Cetak Struk** (`@media print`) dan **Download PDF** (`jsPDF`).

### 6. Riwayat Transaksi, Statistik & Fitur Tambahan
- Pencarian, filter kategori, lihat ulang struk, dan hapus riwayat dengan modal konfirmasi.
- **Grafik Pengeluaran (`Chart.js`)** dinamis berdasarkan kategori layanan.
- **Profil Pengguna (Simulasi)**, **Bantuan & FAQ (Accordion)**, dan **Dark / Light Mode Toggle**.

---

## 🛠 Tech Stack

| Teknologi | Kegunaan |
| :--- | :--- |
| **HTML5 & Semantic ARIA** | Struktur halaman aksesibel & navigasi keyboard (`Tab`, `Enter`, `Escape`) |
| **Tailwind CSS (CDN)** | Styling responsif *mobile-first* & dukungan `darkMode: 'class'` |
| **CSS3 Custom Properties** | Animasi *bottom-sheet*, custom scrollbar, dan `@media print` struk |
| **Vanilla JavaScript (ES6+)** | Arsitektur modular SPA tanpa *framework* atau *build step* |
| **Font Awesome 6** | Ikon antarmuka modern |
| **QRCode.js** | Generator QR Code QRIS dinamis |
| **jsPDF** | Ekspor bukti transaksi ke dokumen `.pdf` |
| **Chart.js** | Visualisasi grafik pengeluaran per kategori |

---

## 📁 Struktur Proyek

```text
Bill-Payment-Top-Up-Application/
├── index.html          # Entry point SPA, layout responsif & seluruh modal
├── README.md           # Dokumentasi proyek
├── css/
│   └── style.css       # Custom properties, animasi & print receipt styling
└── js/
    ├── data.js         # Data dummy realistis Indonesia & prefix provider
    ├── storage.js      # Manajemen state & sinkronisasi localStorage
    ├── utils.js        # Formatter Rupiah/tanggal, validator, toast & loading
    └── app.js          # Routing SPA, event handler, QRIS timer, PDF & Chart.js
```

---

## 🚀 Cara Menjalankan

1. **Clone repository ini:**
   ```bash
   git clone https://github.com/thioharifaisyi28-hub/Bill-Payment-Top-Up-Application.git
   ```
2. **Buka aplikasi:**
   - Buka langsung file `index.html` di browser modern (Chrome, Edge, Firefox, Safari), **atau**
   - Jalankan menggunakan *local web server* seperti Laragon / VS Code Live Server.

---

## 🧪 Data Dummy untuk Testing

### A. Tagihan Umum
| Layanan | Nomor Pelanggan / Kode | Keterangan | Status Awal |
| :--- | :--- | :--- | :--- |
| **PLN** | `530012345678` | Budi Santoso (2200VA) | Belum Lunas |
| **PLN** | `530087654321` | Siti Aminah (Denda Rp25.000) | Belum Lunas |
| **PLN** | `530099887766` | Andi Wijaya (900VA) | **Lunas** |
| **PLN** | `540011223344` | PT Maju Bersama (Denda Rp50.000) | Belum Lunas |
| **PLN** | `540055667788` | Dewi Lestari (1300VA) | Belum Lunas |
| **PDAM** | `1020304050` | Rina Kusuma (Bandung) | Belum Lunas |
| **PDAM** | `2030405060` | Hendra Gunawan (Jakarta + Denda) | Belum Lunas |
| **PDAM** | `3040506070` | Yusuf Pratama (Surabaya) | **Lunas** |
| **Internet** | `122334455667` | Fajar Nugroho (IndiHome) | Belum Lunas |
| **Internet** | `8800112233` | Nadia Putri (Biznet Home) | Belum Lunas |
| **Internet** | `7700445566` | Reza Mahendra (MyRepublic + Denda) | Belum Lunas |
| **Seminar** | `SEM2025TI01` | TechFest Indonesia 2026 | Belum Lunas |
| **Seminar** | `EVT2026FIN9` | Workshop Fintech & AI Security | Belum Lunas |
| **Seminar** | `CONF25UIUX` | UXID National Conference 2026 | **Lunas** |

### B. Biaya Kuliah / SPP
| Mode | Nomor / Kode | Keterangan |
| :--- | :--- | :--- |
| **NIM (12 Digit)** | `202308010002` | Rafli Thio (6 cicilan: 2 Lunas, 4 Belum Lunas) |
| **NIM (12 Digit)** | `202401020088` | Salsabila Azzahra (7 cicilan: 4 Lunas, 3 Belum Lunas) |
| **NIM (12 Digit)** | `202205030114` | Muhammad Rizky (8 cicilan: 3 Lunas, 5 Belum Lunas) |
| **Kode Tagihan** | `986248962486438` | Tagihan UTS — Semester 20252 (Belum Lunas) |
| **Kode Tagihan** | `986248962486999` | Tagihan UAS & Praktikum — Semester 20252 (Belum Lunas) |
| **Kode Tagihan** | `986248962486111` | Registrasi Ulang Semester — Semester 20251 (**Lunas**) |

### C. Nomor HP Uji Coba (Auto-Detect Provider)
| Operator | Nomor Uji Coba | Prefix Didukung |
| :--- | :--- | :--- |
| **Telkomsel** | `081234567890` | `0811, 0812, 0813, 0821, 0822, 0823, 0851, 0852, 0853` |
| **XL Axiata** | `081798765432` | `0817, 0818, 0819, 0859, 0877, 0878` |
| **Indosat Ooredoo** | `085611223344` | `0814, 0815, 0816, 0855, 0856, 0857, 0858` |
| **Tri (3)** | `089612345678` | `0895, 0896, 0897, 0898, 0899` |
| **Smartfren** | `088123456789` | `0881 – 0889` |
| **Axis** | `083812345678` | `0831, 0832, 0833, 0838` |

---

## 📸 Preview Tampilan

### Tampilan Mobile (Mobile-First)
> *Placeholder: Tambahkan screenshot halaman Beranda Mobile (Bottom Navigation) & Modal Pembayaran Bottom-Sheet di sini.*

### Tampilan Desktop
> *Placeholder: Tambahkan screenshot Dashboard Desktop (Sidebar) & Halaman Riwayat Transaksi (Chart.js) di sini.*

---

## 🌐 Panduan Deploy

### GitHub Pages
1. Buka repository ini di GitHub, lalu masuk ke **Settings → Pages**.
2. Pada bagian **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Aplikasi akan aktif di `https://thioharifaisyi28-hub.github.io/Bill-Payment-Top-Up-Application/`.

### Netlify
1. Hubungkan repository GitHub ini di dashboard **Netlify** (atau gunakan *Netlify Drop*).
2. Biarkan *Build command* kosong dan atur *Publish directory* ke `.` (root).
3. Klik **Deploy site**.

---

<div align="center">
  <sub>Dibangun dengan ❤️ menggunakan HTML5, Tailwind CSS, dan Vanilla JavaScript.</sub>
</div>

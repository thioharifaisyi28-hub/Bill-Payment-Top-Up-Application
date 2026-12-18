/**
 * js/data.js
 * Seluruh data dummy realistis Indonesia & mapping prefix provider seluler.
 * Semua data di-freeze/dijadikan referensi awal sebelum disinkronkan ke localStorage.
 */

window.BayarKitaData = (() => {
  // 1. Data Tagihan Umum: PLN (min 5: ada denda & ada yang sudah Lunas)
  const BILLS_PLN = {
    '530012345678': {
      id: '530012345678',
      category: 'PLN',
      provider: 'PLN Pascabayar 2200VA',
      customerName: 'Budi Santoso',
      addressOrPeriod: 'Jl. Merdeka No. 14, Bandung • Periode Des 2026',
      amount: 342500,
      fine: 0,
      dueDate: '20 Desember 2026',
      status: 'Belum Lunas'
    },
    '530087654321': {
      id: '530087654321',
      category: 'PLN',
      provider: 'PLN Pascabayar 1300VA',
      customerName: 'Siti Aminah',
      addressOrPeriod: 'Perum Griya Asri Blok B4, Bekasi • Periode Nov–Des 2026',
      amount: 215000,
      fine: 25000, // Memiliki denda keterlambatan
      dueDate: '20 November 2026',
      status: 'Belum Lunas'
    },
    '530099887766': {
      id: '530099887766',
      category: 'PLN',
      provider: 'PLN Pascabayar 900VA',
      customerName: 'Andi Wijaya',
      addressOrPeriod: 'Jl. Diponegoro No. 88, Surabaya • Periode Des 2026',
      amount: 148000,
      fine: 0,
      dueDate: '20 Desember 2026',
      status: 'Lunas' // Sudah lunas
    },
    '540011223344': {
      id: '540011223344',
      category: 'PLN',
      provider: 'PLN Token / Tagihan 3500VA',
      customerName: 'PT Maju Bersama',
      addressOrPeriod: 'Ruko Sudirman Kav. 9, Jakarta • Periode Des 2026',
      amount: 1250000,
      fine: 50000,
      dueDate: '15 Desember 2026',
      status: 'Belum Lunas'
    },
    '540055667788': {
      id: '540055667788',
      category: 'PLN',
      provider: 'PLN Pascabayar 1300VA',
      customerName: 'Dewi Lestari',
      addressOrPeriod: 'Jl. Kaliurang KM 7, Sleman • Periode Des 2026',
      amount: 189500,
      fine: 0,
      dueDate: '20 Desember 2026',
      status: 'Belum Lunas'
    }
  };

  // 2. Data Tagihan Umum: PDAM (min 3)
  const BILLS_PDAM = {
    '1020304050': {
      id: '1020304050',
      category: 'PDAM',
      provider: 'PDAM Tirtawening Kota Bandung',
      customerName: 'Rina Kusuma',
      addressOrPeriod: 'Jl. Dago Pakar No. 21, Bandung • Pemakaian 24 m³ (Des 2026)',
      amount: 96000,
      fine: 0,
      dueDate: '25 Desember 2026',
      status: 'Belum Lunas'
    },
    '2030405060': {
      id: '2030405060',
      category: 'PDAM',
      provider: 'PAM Jaya DKI Jakarta',
      customerName: 'Hendra Gunawan',
      addressOrPeriod: 'Jl. Tebet Timur Dalam No. 5, Jakarta • Pemakaian 31 m³',
      amount: 135000,
      fine: 10000,
      dueDate: '10 Desember 2026',
      status: 'Belum Lunas'
    },
    '3040506070': {
      id: '3040506070',
      category: 'PDAM',
      provider: 'PDAM Surya Sembada Surabaya',
      customerName: 'Yusuf Pratama',
      addressOrPeriod: 'Jl. Darmo Permai III No. 12, Surabaya • Periode Des 2026',
      amount: 82500,
      fine: 0,
      dueDate: '25 Desember 2026',
      status: 'Lunas'
    }
  };

  // 3. Data Tagihan Umum: Internet (min 3)
  const BILLS_INTERNET = {
    '122334455667': {
      id: '122334455667',
      category: 'Internet',
      provider: 'IndiHome Fiber 50 Mbps',
      customerName: 'Fajar Nugroho',
      addressOrPeriod: 'Paket Internet + TV • Periode Desember 2026',
      amount: 385000,
      fine: 0,
      dueDate: '20 Desember 2026',
      status: 'Belum Lunas'
    },
    '8800112233': {
      id: '8800112233',
      category: 'Internet',
      provider: 'Biznet Home 100 Mbps',
      customerName: 'Nadia Putri',
      addressOrPeriod: 'Biznet Home Internet 1D • Periode Desember 2026',
      amount: 375000,
      fine: 0,
      dueDate: '22 Desember 2026',
      status: 'Belum Lunas'
    },
    '7700445566': {
      id: '7700445566',
      category: 'Internet',
      provider: 'MyRepublic Rocket 150 Mbps',
      customerName: 'Reza Mahendra',
      addressOrPeriod: 'Paket Gamer + Static IP • Periode Desember 2026',
      amount: 499000,
      fine: 15000,
      dueDate: '12 Desember 2026',
      status: 'Belum Lunas'
    }
  };

  // 4. Data Tagihan Umum: Seminar / Event (min 3 kode alfanumerik)
  const BILLS_SEMINAR = {
    'SEM2025TI01': {
      id: 'SEM2025TI01',
      category: 'Seminar',
      provider: 'TechFest Indonesia 2026 — Tiket VIP',
      customerName: 'Rafli Thio',
      addressOrPeriod: 'Sabuga ITB Bandung • 28 Desember 2026',
      amount: 250000,
      fine: 0,
      dueDate: '24 Desember 2026',
      status: 'Belum Lunas'
    },
    'EVT2026FIN9': {
      id: 'EVT2026FIN9',
      category: 'Seminar',
      provider: 'Workshop Fintech & AI Security',
      customerName: 'Aulia Rahman',
      addressOrPeriod: 'Balai Kartini Jakarta • 10 Januari 2027',
      amount: 175000,
      fine: 0,
      dueDate: '30 Desember 2026',
      status: 'Belum Lunas'
    },
    'CONF25UIUX': {
      id: 'CONF25UIUX',
      category: 'Seminar',
      provider: 'UXID National Conference 2026',
      customerName: 'Clara Salsabila',
      addressOrPeriod: 'Online & Onsite Jakarta • 22 Desember 2026',
      amount: 120000,
      fine: 0,
      dueDate: '20 Desember 2026',
      status: 'Lunas'
    }
  };

  // 5. Data SPP Kuliah Mode A: NIM (12 digit, masing-masing 6-8 cicilan)
  const SPP_BY_NIM = {
    '202308010002': {
      nim: '202308010002',
      studentName: 'Rafli Thio',
      faculty: 'Fakultas Ilmu Komputer — Teknik Informatika',
      semester: 'Semester Ganjil 2025/2026',
      installments: [
        { id: '202308010002-1', no: 1, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', amount: 1500000, status: 'Lunas' },
        { id: '202308010002-2', no: 2, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', amount: 1500000, status: 'Lunas' },
        { id: '202308010002-3', no: 3, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', amount: 1500000, status: 'Belum Lunas' },
        { id: '202308010002-4', no: 4, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', amount: 1500000, status: 'Belum Lunas' },
        { id: '202308010002-5', no: 5, description: 'Praktikum & Laboratorium Terpadu', amount: 750000, status: 'Belum Lunas' },
        { id: '202308010002-6', no: 6, description: 'Biaya Ujian Tengah & Akhir Semester', amount: 500000, status: 'Belum Lunas' }
      ]
    },
    '202401020088': {
      nim: '202401020088',
      studentName: 'Salsabila Azzahra',
      faculty: 'Fakultas Ekonomi & Bisnis — Manajemen',
      semester: 'Semester Ganjil 2025/2026',
      installments: [
        { id: '202401020088-1', no: 1, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', amount: 1250000, status: 'Lunas' },
        { id: '202401020088-2', no: 2, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', amount: 1250000, status: 'Lunas' },
        { id: '202401020088-3', no: 3, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', amount: 1250000, status: 'Lunas' },
        { id: '202401020088-4', no: 4, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', amount: 1250000, status: 'Belum Lunas' },
        { id: '202401020088-5', no: 5, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', amount: 1250000, status: 'Belum Lunas' },
        { id: '202401020088-6', no: 6, description: 'Dana Pengembangan Mahasiswa', amount: 600000, status: 'Belum Lunas' },
        { id: '202401020088-7', no: 7, description: 'Asuransi & Kemahasiswaan', amount: 250000, status: 'Lunas' }
      ]
    },
    '202205030114': {
      nim: '202205030114',
      studentName: 'Muhammad Rizky',
      faculty: 'Fakultas Teknik — Teknik Sipil',
      semester: 'Semester Ganjil 2025/2026',
      installments: [
        { id: '202205030114-1', no: 1, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', amount: 1750000, status: 'Lunas' },
        { id: '202205030114-2', no: 2, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', amount: 1750000, status: 'Belum Lunas' },
        { id: '202205030114-3', no: 3, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', amount: 1750000, status: 'Belum Lunas' },
        { id: '202205030114-4', no: 4, description: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', amount: 1750000, status: 'Belum Lunas' },
        { id: '202205030114-5', no: 5, description: 'Studio Perancangan & Lapangan', amount: 900000, status: 'Belum Lunas' },
        { id: '202205030114-6', no: 6, description: 'Bimbingan Tugas Akhir', amount: 1000000, status: 'Belum Lunas' },
        { id: '202205030114-7', no: 7, description: 'Sertifikasi Kompetensi', amount: 450000, status: 'Lunas' },
        { id: '202205030114-8', no: 8, description: 'Perpustakaan & Digital Journal', amount: 200000, status: 'Lunas' }
      ]
    }
  };

  // 6. Data SPP Kuliah Mode B: Kode Tagihan Spesifik (min 3, wajib ada 986248962486438)
  const SPP_BY_CODE = {
    '986248962486438': {
      code: '986248962486438',
      studentName: 'Rafli Thio (202308010002)',
      description: 'Tagihan UTS',
      semester: 'Semester 20252',
      amount: 850000,
      status: 'Belum Lunas'
    },
    '986248962486999': {
      code: '986248962486999',
      studentName: 'Salsabila Azzahra (202401020088)',
      description: 'Tagihan UAS & Praktikum',
      semester: 'Semester 20252',
      amount: 1150000,
      status: 'Belum Lunas'
    },
    '986248962486111': {
      code: '986248962486111',
      studentName: 'Muhammad Rizky (202205030114)',
      description: 'Registrasi Ulang Semester',
      semester: 'Semester 20251',
      amount: 650000,
      status: 'Lunas'
    }
  };

  // 7. Data Provider Seluler & Prefix Mapping Indonesia
  const PROVIDERS = [
    {
      id: 'telkomsel',
      name: 'Telkomsel',
      short: 'TSEL',
      sampleNumber: '081234567890',
      badgeClass: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
      ringClass: 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/60 dark:bg-rose-950/30',
      prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853']
    },
    {
      id: 'xl',
      name: 'XL Axiata',
      short: 'XL',
      sampleNumber: '081798765432',
      badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
      ringClass: 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/60 dark:bg-blue-950/30',
      prefixes: ['0817', '0818', '0819', '0859', '0877', '0878']
    },
    {
      id: 'indosat',
      name: 'Indosat Ooredoo',
      short: 'IM3',
      sampleNumber: '085611223344',
      badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
      ringClass: 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/60 dark:bg-amber-950/30',
      prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858']
    },
    {
      id: 'tri',
      name: 'Tri (3)',
      short: '3',
      sampleNumber: '089612345678',
      badgeClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
      ringClass: 'border-purple-500 ring-2 ring-purple-500/20 bg-purple-50/60 dark:bg-purple-950/30',
      prefixes: ['0895', '0896', '0897', '0898', '0899']
    },
    {
      id: 'smartfren',
      name: 'Smartfren',
      short: 'SF',
      sampleNumber: '088123456789',
      badgeClass: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
      ringClass: 'border-pink-500 ring-2 ring-pink-500/20 bg-pink-50/60 dark:bg-pink-950/30',
      prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889']
    },
    {
      id: 'axis',
      name: 'Axis',
      short: 'AXIS',
      sampleNumber: '083812345678',
      badgeClass: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/40 dark:text-fuchsia-300',
      ringClass: 'border-fuchsia-500 ring-2 ring-fuchsia-500/20 bg-fuchsia-50/60 dark:bg-fuchsia-950/30',
      prefixes: ['0831', '0832', '0833', '0838']
    }
  ];

  const PULSA_NOMINALS = [
    { nominal: 10000, price: 11500, label: 'Pulsa Rp10.000' },
    { nominal: 25000, price: 26500, label: 'Pulsa Rp25.000' },
    { nominal: 50000, price: 51000, label: 'Pulsa Rp50.000' },
    { nominal: 100000, price: 100500, label: 'Pulsa Rp100.000' },
    { nominal: 200000, price: 199500, label: 'Pulsa Rp200.000' }
  ];

  const PAKET_DATA = [
    {
      id: 'data-1',
      name: 'Paket Hemat Harian 5 GB',
      quota: '5 GB / 7 Hari',
      desc: 'Kuota Utama 24 Jam + Unlimited Chat',
      price: 25000
    },
    {
      id: 'data-2',
      name: 'Combo Bulanan 18 GB',
      quota: '18 GB / 30 Hari',
      desc: '15 GB Utama + 3 GB Kuota Malam + Nelpon 30 Menit',
      price: 55000
    },
    {
      id: 'data-3',
      name: 'Super Kuota 45 GB',
      quota: '45 GB / 30 Hari',
      desc: 'Full Kuota Utama 4G/5G Tanpa Pembagian',
      price: 98000
    },
    {
      id: 'data-4',
      name: 'Unlimited Max 100 GB',
      quota: '100 GB / 30 Hari',
      desc: 'Prioritas Jaringan + Bonus Streaming HD',
      price: 165000
    }
  ];

  // Promo Banners untuk Carousel Beranda
  const PROMOS = [
    {
      badge: 'CASHBACK 10%',
      title: 'Bayar Listrik PLN & PDAM Bebas Antre',
      desc: 'Gunakan QRIS atau Virtual Account untuk proses instan kurang dari 5 detik.',
      gradient: 'from-emerald-600 to-teal-700',
      cta: 'Bayar Tagihan',
      targetView: 'tagihan'
    },
    {
      badge: 'KAMPUS MERDEKA',
      title: 'Cicilan SPP Kuliah Lebih Fleksibel',
      desc: 'Pilih beberapa cicilan semester sekaligus via NIM atau langsung pakai Kode Tagihan.',
      gradient: 'from-teal-600 to-cyan-700',
      cta: 'Cek SPP Kuliah',
      targetView: 'spp'
    },
    {
      badge: 'FLASH TOP-UP',
      title: 'Pulsa & Paket Data All Operator 24 Jam',
      desc: 'Deteksi provider otomatis dengan harga kompetitif untuk Telkomsel, XL, Indosat, Tri, Smartfren & Axis.',
      gradient: 'from-slate-800 to-emerald-800',
      cta: 'Isi Pulsa',
      targetView: 'pulsa'
    }
  ];

  // FAQ Items
  const FAQS = [
    {
      q: 'Bagaimana cara membayar tagihan menggunakan Virtual Account (VA)?',
      a: 'Pilih metode Virtual Account pada modal pembayaran, pilih bank (BCA, BNI, Mandiri, atau BRI), salin nomor VA unik yang muncul, lalu klik tombol "Bayar Sekarang" untuk menyelesaikan simulasi pembayaran.'
    },
    {
      q: 'Apakah QRIS memiliki batas waktu pembayaran?',
      a: 'Ya, setiap kode QRIS simulasi memiliki batas waktu 5 menit (05:00) yang berjalan mundur secara real-time. Jika modal ditutup, timer otomatis dihentikan.'
    },
    {
      q: 'Bagaimana cara membayar beberapa cicilan SPP sekaligus?',
      a: 'Buka menu SPP -> pilih tab "Cek via NIM" -> masukkan 12 digit NIM -> centang beberapa cicilan yang berstatus "Belum Lunas" -> total akan terhitung otomatis di bilah bawah, lalu klik "Bayar Cicilan Terpilih".'
    },
    {
      q: 'Apakah data transaksi dan status Lunas tersimpan permanen?',
      a: 'Ya, seluruh saldo simulasi, riwayat transaksi, status lunas tagihan/SPP, profil pengguna, dan tema (Dark/Light) tersimpan di localStorage browser Anda.'
    }
  ];

  return {
    BILLS_PLN,
    BILLS_PDAM,
    BILLS_INTERNET,
    BILLS_SEMINAR,
    SPP_BY_NIM,
    SPP_BY_CODE,
    PROVIDERS,
    PULSA_NOMINALS,
    PAKET_DATA,
    PROMOS,
    FAQS
  };
})();

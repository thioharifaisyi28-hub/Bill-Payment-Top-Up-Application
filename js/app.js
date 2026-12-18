/**
 * js/app.js
 * Logika utama SPA BayarKita:
 * Routing/Tab switching, rendering dinamis, validasi, alur pembayaran 3 metode,
 * QRIS countdown timer, PDF export (jsPDF), cetak struk, dan Chart.js.
 */

(() => {
  const D = window.BayarKitaData;
  const S = window.BayarKitaStorage;
  const U = window.BayarKitaUtils;

  // ==================== APP STATE ====================
  const state = {
    currentView: 'beranda',
    billCategory: 'pln',
    currentBillResult: null,
    sppMode: 'nim',
    currentSppNimData: null,
    selectedSppIds: new Set(),
    currentSppCodeData: null,
    pulsaTab: 'pulsa',
    selectedProvider: null,
    selectedProduct: null, // { type: 'pulsa'|'data', name, price, adminFee, total }
    promoIndex: 0,
    promoTimer: null,
    // Payment modal state
    pendingPayment: null, // { category, serviceName, customerDetail, amount, refContext }
    selectedMethod: null, // 'va' | 'qris' | 'teller'
    selectedVaBank: 'BCA',
    vaNumber: '',
    tellerCode: '',
    qrisTimerId: null,
    qrisSecondsLeft: 300,
    activeReceipt: null,
    spendingChart: null
  };

  // ==================== INIT ====================
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(S.getTheme());
    renderUserUI();
    renderSaldoUI();
    renderPromoCarousel();
    renderFAQ();
    renderBillCategoryUI();
    renderSppDummyChips();
    renderPulsaUI();
    bindEvents();
    switchView('beranda');
  });

  // ==================== THEME ====================
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.querySelectorAll('.theme-label').forEach((el) => {
      el.textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
    });
    S.setTheme(theme);
    if (state.currentView === 'riwayat') {
      renderSpendingChart();
    }
  }

  function toggleTheme() {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next);
  }

  // ==================== USER & SALDO UI ====================
  function renderUserUI() {
    const user = S.getUser();
    const initials = U.getInitials(user.name);
    const firstName = user.name.split(/\s+/)[0] || user.name;

    const setEl = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setEl('desktop-avatar', initials);
    setEl('desktop-user-name', user.name);
    setEl('desktop-user-email', user.email);
    setEl('mobile-avatar', initials);
    setEl('mobile-user-first', firstName);
  }

  function renderSaldoUI() {
    const saldo = S.getSaldo();
    const isHidden = S.getHideSaldo();
    const amountEl = document.getElementById('saldo-amount');
    const iconEl = document.getElementById('icon-toggle-saldo');

    if (amountEl) {
      amountEl.textContent = isHidden ? 'Rp••••••••' : U.formatRupiah(saldo);
    }
    if (iconEl) {
      iconEl.className = isHidden ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
    }
    renderDashboardSummary();
  }

  function renderDashboardSummary() {
    const list = S.getTransactions();
    const totalTrx = list.length;
    const totalSpent = list.reduce((sum, t) => sum + (Number(t.total) || 0), 0);

    const trxEl = document.getElementById('dash-total-trx');
    const spentEl = document.getElementById('dash-total-spent');
    if (trxEl) trxEl.textContent = String(totalTrx);
    if (spentEl) spentEl.textContent = U.formatRupiah(totalSpent);

    renderDashboardRecent(list.slice(0, 3));
  }

  function renderDashboardRecent(recent) {
    const container = document.getElementById('dashboard-recent-list');
    if (!container) return;

    if (!recent.length) {
      container.innerHTML = `
        <div class="text-center py-8 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
          <i class="fa-solid fa-receipt text-2xl text-slate-400 mb-2" aria-hidden="true"></i>
          <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">Belum ada transaksi</p>
          <p class="text-xs text-slate-400 mt-0.5">Mulai bayar tagihan, SPP, atau isi pulsa untuk melihat riwayat.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = recent.map((trx) => `
      <div class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <i class="${getCategoryIcon(trx.category)}" aria-hidden="true"></i>
          </div>
          <div class="min-w-0">
            <p class="text-sm font-bold text-slate-900 dark:text-white truncate">${U.escapeHtml(trx.serviceName)}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400 truncate">${U.escapeHtml(trx.customerDetail)} • ${U.formatDateID(trx.date)}</p>
          </div>
        </div>
        <div class="text-right shrink-0">
          <p class="text-sm font-extrabold font-mono text-slate-900 dark:text-white">${U.formatRupiah(trx.total)}</p>
          <button type="button" data-open-receipt="${U.escapeHtml(trx.ref)}" class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline">Lihat Struk</button>
        </div>
      </div>
    `).join('');
  }

  function getCategoryIcon(cat) {
    const map = {
      PLN: 'fa-solid fa-bolt',
      PDAM: 'fa-solid fa-droplet',
      Internet: 'fa-solid fa-wifi',
      Seminar: 'fa-solid fa-ticket',
      SPP: 'fa-solid fa-graduation-cap',
      Pulsa: 'fa-solid fa-mobile-screen-button'
    };
    return map[cat] || 'fa-solid fa-receipt';
  }

  // ==================== SPA NAVIGATION ====================
  const VIEW_META = {
    beranda: { title: 'Beranda', subtitle: 'Kelola saldo, bayar tagihan, SPP, dan pulsa dalam satu genggaman.' },
    tagihan: { title: 'Tagihan Umum', subtitle: 'Bayar Listrik PLN, PDAM, Internet, dan tiket Seminar/Event.' },
    spp: { title: 'Biaya Kuliah / SPP', subtitle: 'Cek dan bayar cicilan semester via NIM atau Kode Tagihan.' },
    pulsa: { title: 'Pulsa & Paket Data', subtitle: 'Isi ulang cepat dengan deteksi otomatis 6 operator Indonesia.' },
    riwayat: { title: 'Riwayat & Statistik', subtitle: 'Pantau seluruh transaksi dan grafik pengeluaran Anda.' }
  };

  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    state.currentView = viewName;

    document.querySelectorAll('.spa-view').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
    });

    document.querySelectorAll('.nav-btn-desktop, .nav-btn-mobile').forEach((btn) => {
      const active = btn.dataset.nav === viewName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    const titleEl = document.getElementById('page-title-desktop');
    const subEl = document.getElementById('page-subtitle-desktop');
    if (titleEl) titleEl.textContent = VIEW_META[viewName].title;
    if (subEl) subEl.textContent = VIEW_META[viewName].subtitle;

    // Sticky bar SPP hanya muncul di view SPP mode NIM dengan item terpilih
    updateSppStickyBar();

    if (viewName === 'riwayat') {
      renderHistoryView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== PROMO CAROUSEL ====================
  function renderPromoCarousel() {
    const track = document.getElementById('promo-track');
    const dots = document.getElementById('promo-dots');
    if (!track || !dots) return;

    track.innerHTML = D.PROMOS.map((p) => `
      <div class="w-full shrink-0 bg-gradient-to-r ${p.gradient} text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1.5 max-w-xl">
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold tracking-wider uppercase">${U.escapeHtml(p.badge)}</span>
          <h4 class="text-base sm:text-lg font-extrabold leading-snug">${U.escapeHtml(p.title)}</h4>
          <p class="text-xs sm:text-sm text-white/85">${U.escapeHtml(p.desc)}</p>
        </div>
        <button type="button" data-goto="${p.targetView}" class="shrink-0 self-start sm:self-center px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition-colors min-h-[44px]">
          ${U.escapeHtml(p.cta)} <i class="fa-solid fa-arrow-right ml-1" aria-hidden="true"></i>
        </button>
      </div>
    `).join('');

    dots.innerHTML = D.PROMOS.map((_, idx) => `
      <button type="button" data-promo-dot="${idx}" class="h-2 rounded-full transition-all ${idx === 0 ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-300 dark:bg-slate-700'}" aria-label="Slide promo ${idx + 1}"></button>
    `).join('');

    startPromoAutoplay();
  }

  function goToPromo(index) {
    const total = D.PROMOS.length;
    state.promoIndex = (index + total) % total;
    const track = document.getElementById('promo-track');
    if (track) {
      track.style.transform = `translateX(-${state.promoIndex * 100}%)`;
    }
    document.querySelectorAll('[data-promo-dot]').forEach((dot, idx) => {
      const active = idx === state.promoIndex;
      dot.className = `h-2 rounded-full transition-all ${active ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-300 dark:bg-slate-700'}`;
    });
  }

  function startPromoAutoplay() {
    if (state.promoTimer) clearInterval(state.promoTimer);
    state.promoTimer = setInterval(() => goToPromo(state.promoIndex + 1), 6000);
  }

  // ==================== TAGIHAN UMUM ====================
  const BILL_CAT_CONFIG = {
    pln: {
      label: 'Nomor Pelanggan / ID Pelanggan PLN (8–12 digit angka)',
      placeholder: 'Contoh: 530012345678',
      icon: 'fa-solid fa-bolt',
      inputMode: 'numeric',
      chips: [
        { code: '530012345678', tag: 'Normal' },
        { code: '530087654321', tag: 'Ada Denda' },
        { code: '530099887766', tag: 'Sudah Lunas' }
      ]
    },
    pdam: {
      label: 'Nomor Pelanggan PDAM (8–12 digit angka)',
      placeholder: 'Contoh: 1020304050',
      icon: 'fa-solid fa-droplet',
      inputMode: 'numeric',
      chips: [
        { code: '1020304050', tag: 'Bandung' },
        { code: '2030405060', tag: 'Jakarta (Denda)' },
        { code: '3040506070', tag: 'Lunas' }
      ]
    },
    internet: {
      label: 'ID Pelanggan Internet / IndiHome / Biznet (8–12 digit angka)',
      placeholder: 'Contoh: 122334455667',
      icon: 'fa-solid fa-wifi',
      inputMode: 'numeric',
      chips: [
        { code: '122334455667', tag: 'IndiHome' },
        { code: '8800112233', tag: 'Biznet' },
        { code: '7700445566', tag: 'MyRepublic' }
      ]
    },
    seminar: {
      label: 'Kode Pendaftaran Seminar / Event (8–12 karakter alfanumerik)',
      placeholder: 'Contoh: SEM2025TI01',
      icon: 'fa-solid fa-ticket',
      inputMode: 'text',
      chips: [
        { code: 'SEM2025TI01', tag: 'TechFest' },
        { code: 'EVT2026FIN9', tag: 'Workshop AI' },
        { code: 'CONF25UIUX', tag: 'Lunas' }
      ]
    }
  };

  function renderBillCategoryUI() {
    const cat = state.billCategory;
    const cfg = BILL_CAT_CONFIG[cat];

    document.querySelectorAll('.bill-cat-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', tab.dataset.billCat === cat ? 'true' : 'false');
    });

    const labelEl = document.getElementById('label-bill-input');
    const inputEl = document.getElementById('input-bill-number');
    const iconEl = document.getElementById('icon-bill-input');
    const errEl = document.getElementById('bill-input-error');
    const chipsEl = document.getElementById('bill-dummy-chips');
    const resultEl = document.getElementById('bill-result-container');

    if (labelEl) labelEl.textContent = cfg.label;
    if (inputEl) {
      inputEl.value = '';
      inputEl.placeholder = cfg.placeholder;
      inputEl.setAttribute('inputmode', cfg.inputMode);
    }
    if (iconEl) iconEl.className = cfg.icon;
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }
    if (resultEl) resultEl.innerHTML = '';
    state.currentBillResult = null;

    if (chipsEl) {
      chipsEl.innerHTML = cfg.chips.map((c) => `
        <button type="button" data-dummy-bill="${c.code}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors min-h-[34px]">
          <span class="font-mono">${c.code}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300">${c.tag}</span>
        </button>
      `).join('');
    }
  }

  function validateBillInputRealtime() {
    const input = document.getElementById('input-bill-number');
    const errEl = document.getElementById('bill-input-error');
    if (!input || !errEl) return false;

    const val = input.value.trim();
    if (!val) {
      errEl.classList.add('hidden');
      errEl.textContent = '';
      return false;
    }

    const res = U.validateBillNumber(state.billCategory, val);
    if (!res.valid) {
      errEl.textContent = res.message;
      errEl.classList.remove('hidden');
      return false;
    }
    errEl.classList.add('hidden');
    errEl.textContent = '';
    return true;
  }

  function handleCheckBillSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('input-bill-number');
    const errEl = document.getElementById('bill-input-error');
    const resultEl = document.getElementById('bill-result-container');

    const validation = U.validateBillNumber(state.billCategory, input.value);
    if (!validation.valid) {
      errEl.textContent = validation.message;
      errEl.classList.remove('hidden');
      resultEl.innerHTML = '';
      input.focus();
      return;
    }
    errEl.classList.add('hidden');

    // Loading Skeleton (950ms)
    resultEl.innerHTML = renderSkeletonCard();
    setTimeout(() => {
      const bill = S.findBill(state.billCategory, validation.value);
      if (!bill) {
        state.currentBillResult = null;
        resultEl.innerHTML = `
          <div class="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-5 flex items-start gap-3">
            <i class="fa-solid fa-circle-exclamation text-rose-600 dark:text-rose-400 text-lg mt-0.5" aria-hidden="true"></i>
            <div>
              <h4 class="text-sm font-bold text-rose-800 dark:text-rose-300">Nomor Pelanggan Tidak Terdaftar</h4>
              <p class="text-xs text-rose-700 dark:text-rose-400 mt-1">Nomor <strong>${U.escapeHtml(validation.value)}</strong> tidak ditemukan pada layanan ${state.billCategory.toUpperCase()}. Gunakan chip "Coba Nomor Dummy" untuk pengujian.</p>
            </div>
          </div>
        `;
        return;
      }

      state.currentBillResult = bill;
      renderBillResultCard(bill);
    }, 950);
  }

  function renderBillResultCard(bill) {
    const resultEl = document.getElementById('bill-result-container');
    if (!resultEl) return;

    const total = bill.amount + (bill.fine || 0);
    const isPaid = bill.status === 'Lunas';

    resultEl.innerHTML = `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">${U.escapeHtml(bill.provider)}</span>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">${U.escapeHtml(bill.customerName)}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${U.escapeHtml(bill.addressOrPeriod)}</p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-extrabold ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}">
            ${U.escapeHtml(bill.status)}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div class="flex justify-between sm:block">
            <span class="text-xs text-slate-500 dark:text-slate-400">ID / No. Pelanggan</span>
            <p class="font-mono font-bold text-slate-900 dark:text-white">${U.escapeHtml(bill.id)}</p>
          </div>
          <div class="flex justify-between sm:block">
            <span class="text-xs text-slate-500 dark:text-slate-400">Tanggal Jatuh Tempo</span>
            <p class="font-semibold text-slate-900 dark:text-white">${U.escapeHtml(bill.dueDate)}</p>
          </div>
          <div class="flex justify-between sm:block">
            <span class="text-xs text-slate-500 dark:text-slate-400">Tagihan Pokok</span>
            <p class="font-mono font-bold text-slate-900 dark:text-white">${U.formatRupiah(bill.amount)}</p>
          </div>
          <div class="flex justify-between sm:block">
            <span class="text-xs text-slate-500 dark:text-slate-400">Denda Keterlambatan</span>
            <p class="font-mono font-bold ${bill.fine > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}">${U.formatRupiah(bill.fine || 0)}</p>
          </div>
        </div>

        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between">
          <span class="text-sm font-bold text-slate-700 dark:text-slate-200">Total Bayar</span>
          <span class="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">${U.formatRupiah(total)}</span>
        </div>

        ${isPaid ? `
          <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
            <span>Tagihan ini sudah berstatus <strong>LUNAS</strong>. Pembayaran tidak dapat dilakukan dua kali.</span>
          </div>
        ` : ''}

        <button type="button" id="btn-pay-bill" ${isPaid ? 'disabled' : ''} class="w-full py-3.5 px-6 rounded-xl font-bold text-sm min-h-[48px] flex items-center justify-center gap-2 transition-all ${isPaid ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'}">
          <i class="fa-solid fa-credit-card" aria-hidden="true"></i>
          <span>${isPaid ? 'Tagihan Sudah Lunas' : 'Bayar Tagihan Sekarang'}</span>
        </button>
      </div>
    `;
  }

  // ==================== BIAYA KULIAH / SPP ====================
  function renderSppDummyChips() {
    const nimChips = document.getElementById('spp-nim-chips');
    const kodeChips = document.getElementById('spp-kode-chips');

    if (nimChips) {
      const nims = [
        { nim: '202308010002', name: 'Rafli Thio' },
        { nim: '202401020088', name: 'Salsabila' },
        { nim: '202205030114', name: 'M. Rizky' }
      ];
      nimChips.innerHTML = nims.map((n) => `
        <button type="button" data-dummy-nim="${n.nim}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors min-h-[34px]">
          <span class="font-mono">${n.nim}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300">${n.name}</span>
        </button>
      `).join('');
    }

    if (kodeChips) {
      const kodes = [
        { code: '986248962486438', tag: 'Tagihan UTS' },
        { code: '986248962486999', tag: 'Tagihan UAS' },
        { code: '986248962486111', tag: 'Lunas' }
      ];
      kodeChips.innerHTML = kodes.map((k) => `
        <button type="button" data-dummy-kode="${k.code}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors min-h-[34px]">
          <span class="font-mono">${k.code}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300">${k.tag}</span>
        </button>
      `).join('');
    }
  }

  function switchSppMode(mode) {
    state.sppMode = mode;
    document.querySelectorAll('.spp-mode-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', tab.dataset.sppMode === mode ? 'true' : 'false');
    });
    document.getElementById('spp-panel-nim').classList.toggle('hidden', mode !== 'nim');
    document.getElementById('spp-panel-kode').classList.toggle('hidden', mode !== 'kode');
    updateSppStickyBar();
  }

  function handleCheckNimSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('input-spp-nim');
    const errEl = document.getElementById('spp-nim-error');
    const resultEl = document.getElementById('spp-nim-result');

    const validation = U.validateNim(input.value);
    if (!validation.valid) {
      errEl.textContent = validation.message;
      errEl.classList.remove('hidden');
      resultEl.innerHTML = '';
      state.currentSppNimData = null;
      state.selectedSppIds.clear();
      updateSppStickyBar();
      input.focus();
      return;
    }
    errEl.classList.add('hidden');

    resultEl.innerHTML = renderSkeletonCard();
    setTimeout(() => {
      const data = S.findSppByNim(validation.value);
      if (!data) {
        state.currentSppNimData = null;
        state.selectedSppIds.clear();
        updateSppStickyBar();
        resultEl.innerHTML = `
          <div class="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-5 flex items-start gap-3">
            <i class="fa-solid fa-circle-exclamation text-rose-600 dark:text-rose-400 text-lg mt-0.5" aria-hidden="true"></i>
            <div>
              <h4 class="text-sm font-bold text-rose-800 dark:text-rose-300">NIM Tidak Terdaftar</h4>
              <p class="text-xs text-rose-700 dark:text-rose-400 mt-1">NIM <strong>${U.escapeHtml(validation.value)}</strong> tidak ditemukan di sistem akademik. Silakan gunakan chip NIM dummy di atas.</p>
            </div>
          </div>
        `;
        return;
      }

      state.currentSppNimData = data;
      state.selectedSppIds.clear();
      renderSppNimResult(data);
    }, 900);
  }

  function renderSppNimResult(data) {
    const resultEl = document.getElementById('spp-nim-result');
    if (!resultEl) return;

    const mobileCards = data.installments.map((item) => {
      const isPaid = item.status === 'Lunas';
      const checked = state.selectedSppIds.has(item.id);
      return `
        <label class="flex items-start gap-3 p-4 rounded-2xl border ${isPaid ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-75' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-emerald-500 cursor-pointer'} transition-all">
          <input type="checkbox" data-spp-check="${item.id}" ${isPaid ? 'disabled' : ''} ${checked ? 'checked' : ''} class="mt-1 w-5 h-5 rounded accent-emerald-600 cursor-pointer disabled:cursor-not-allowed" />
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-slate-400">Cicilan #${item.no}</span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}">${item.status}</span>
            </div>
            <p class="text-sm font-bold text-slate-900 dark:text-white mt-1">${U.escapeHtml(item.description)}</p>
            <p class="text-sm font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1.5">${U.formatRupiah(item.amount)}</p>
          </div>
        </label>
      `;
    }).join('');

    const desktopRows = data.installments.map((item) => {
      const isPaid = item.status === 'Lunas';
      const checked = state.selectedSppIds.has(item.id);
      return `
        <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 ${isPaid ? 'opacity-70' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}">
          <td class="py-3.5 px-4 text-center">
            <input type="checkbox" data-spp-check="${item.id}" ${isPaid ? 'disabled' : ''} ${checked ? 'checked' : ''} aria-label="Pilih ${U.escapeHtml(item.description)}" class="w-5 h-5 rounded accent-emerald-600 cursor-pointer disabled:cursor-not-allowed" />
          </td>
          <td class="py-3.5 px-4 text-sm font-mono text-slate-500 dark:text-slate-400">${item.no}</td>
          <td class="py-3.5 px-4 text-sm font-semibold text-slate-900 dark:text-white">${U.escapeHtml(item.description)}</td>
          <td class="py-3.5 px-4 text-sm font-extrabold font-mono text-slate-900 dark:text-white text-right">${U.formatRupiah(item.amount)}</td>
          <td class="py-3.5 px-4 text-center">
            <span class="px-2.5 py-1 rounded-full text-xs font-extrabold ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}">${item.status}</span>
          </td>
        </tr>
      `;
    }).join('');

    resultEl.innerHTML = `
      <div class="space-y-4">
        <div class="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">${U.escapeHtml(data.semester)}</p>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">${U.escapeHtml(data.studentName)} <span class="font-mono text-sm font-semibold text-slate-500 dark:text-slate-400">(${data.nim})</span></h3>
            <p class="text-xs text-slate-600 dark:text-slate-300">${U.escapeHtml(data.faculty)}</p>
          </div>
          <span class="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Centang cicilan yang ingin dibayar</span>
        </div>

        <!-- Mobile Card List -->
        <div class="md:hidden space-y-3">${mobileCards}</div>

        <!-- Desktop Responsive Table -->
        <div class="hidden md:block rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <table class="w-full text-left border-collapse">
            <thead class="bg-slate-50 dark:bg-slate-800/80 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th class="py-3 px-4 text-center w-14">Pilih</th>
                <th class="py-3 px-4 w-14">No</th>
                <th class="py-3 px-4">Deskripsi Tagihan</th>
                <th class="py-3 px-4 text-right">Jumlah</th>
                <th class="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody>${desktopRows}</tbody>
          </table>
        </div>
      </div>
    `;

    updateSppStickyBar();
  }

  function updateSppStickyBar() {
    const bar = document.getElementById('spp-sticky-bar');
    const countEl = document.getElementById('spp-selected-count');
    const totalEl = document.getElementById('spp-selected-total');
    if (!bar) return;

    const shouldShow =
      state.currentView === 'spp' &&
      state.sppMode === 'nim' &&
      state.currentSppNimData &&
      state.selectedSppIds.size > 0;

    bar.classList.toggle('hidden', !shouldShow);

    if (shouldShow) {
      const selectedItems = state.currentSppNimData.installments.filter((i) =>
        state.selectedSppIds.has(i.id)
      );
      const total = selectedItems.reduce((sum, i) => sum + i.amount, 0);
      if (countEl) countEl.textContent = String(selectedItems.length);
      if (totalEl) totalEl.textContent = U.formatRupiah(total);
    }
  }

  function handleCheckKodeSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('input-spp-kode');
    const errEl = document.getElementById('spp-kode-error');
    const resultEl = document.getElementById('spp-kode-result');

    const val = input.value.trim();
    if (!val || !/^\d{8,20}$/.test(val)) {
      errEl.textContent = 'Kode tagihan wajib berupa 8–20 digit angka (contoh: 986248962486438).';
      errEl.classList.remove('hidden');
      resultEl.innerHTML = '';
      input.focus();
      return;
    }
    errEl.classList.add('hidden');

    resultEl.innerHTML = renderSkeletonCard();
    setTimeout(() => {
      const item = S.findSppByCode(val);
      if (!item) {
        state.currentSppCodeData = null;
        resultEl.innerHTML = `
          <div class="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-5 flex items-start gap-3">
            <i class="fa-solid fa-circle-exclamation text-rose-600 dark:text-rose-400 text-lg mt-0.5" aria-hidden="true"></i>
            <div>
              <h4 class="text-sm font-bold text-rose-800 dark:text-rose-300">Kode Tagihan Tidak Ditemukan</h4>
              <p class="text-xs text-rose-700 dark:text-rose-400 mt-1">Kode <strong>${U.escapeHtml(val)}</strong> tidak terdaftar. Coba gunakan <code>986248962486438</code>.</p>
            </div>
          </div>
        `;
        return;
      }

      state.currentSppCodeData = item;
      renderSppCodeResult(item);
    }, 900);
  }

  function renderSppCodeResult(item) {
    const resultEl = document.getElementById('spp-kode-result');
    if (!resultEl) return;

    const isPaid = item.status === 'Lunas';
    resultEl.innerHTML = `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">Kode: ${U.escapeHtml(item.code)}</p>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">${U.escapeHtml(item.description)}</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${U.escapeHtml(item.studentName)}</p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-extrabold ${isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}">
            ${U.escapeHtml(item.status)}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span class="text-xs text-slate-500 dark:text-slate-400">Semester</span>
            <p class="font-bold text-slate-900 dark:text-white">${U.escapeHtml(item.semester)}</p>
          </div>
          <div class="text-right">
            <span class="text-xs text-slate-500 dark:text-slate-400">Nominal Tagihan</span>
            <p class="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400">${U.formatRupiah(item.amount)}</p>
          </div>
        </div>

        ${isPaid ? `
          <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
            <span>Kode tagihan ini sudah berstatus <strong>LUNAS</strong>.</span>
          </div>
        ` : ''}

        <button type="button" id="btn-pay-spp-code" ${isPaid ? 'disabled' : ''} class="w-full py-3.5 px-6 rounded-xl font-bold text-sm min-h-[48px] flex items-center justify-center gap-2 transition-all ${isPaid ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-600/20'}">
          <i class="fa-solid fa-credit-card" aria-hidden="true"></i>
          <span>${isPaid ? 'Sudah Lunas' : 'Bayar Tagihan Kuliah'}</span>
        </button>
      </div>
    `;
  }

  // ==================== PULSA & PAKET DATA ====================
  function renderPulsaUI() {
    const providerGrid = document.getElementById('provider-grid');
    const nominalGrid = document.getElementById('pulsa-nominal-grid');
    const paketGrid = document.getElementById('paket-data-grid');

    if (providerGrid) {
      providerGrid.innerHTML = D.PROVIDERS.map((p) => `
        <button type="button" data-provider-card="${p.id}" class="provider-card p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-emerald-500 flex flex-col items-center justify-center gap-1.5 transition-all min-h-[72px]">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${p.badgeClass}">${p.short}</span>
          <span class="text-xs font-bold text-slate-700 dark:text-slate-200 text-center">${p.name}</span>
        </button>
      `).join('');
    }

    if (nominalGrid) {
      nominalGrid.innerHTML = D.PULSA_NOMINALS.map((n) => `
        <button type="button" data-pulsa-nominal="${n.nominal}" data-pulsa-price="${n.price}" class="pulsa-product-btn p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-left transition-all min-h-[82px]">
          <p class="text-base font-extrabold font-mono text-slate-900 dark:text-white">${U.formatRupiah(n.nominal)}</p>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Harga: <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400">${U.formatRupiah(n.price)}</span></p>
        </button>
      `).join('');
    }

    if (paketGrid) {
      paketGrid.innerHTML = D.PAKET_DATA.map((d) => `
        <button type="button" data-paket-id="${d.id}" class="pulsa-product-btn p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-left transition-all flex items-center justify-between gap-3 min-h-[90px]">
          <div class="min-w-0">
            <span class="inline-block px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">${U.escapeHtml(d.quota)}</span>
            <h4 class="text-sm font-extrabold text-slate-900 dark:text-white mt-1">${U.escapeHtml(d.name)}</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${U.escapeHtml(d.desc)}</p>
          </div>
          <div class="text-right shrink-0">
            <p class="text-sm font-extrabold font-mono text-emerald-600 dark:text-emerald-400">${U.formatRupiah(d.price)}</p>
          </div>
        </button>
      `).join('');
    }
  }

  function handlePhoneInput() {
    const input = document.getElementById('input-phone-number');
    const errEl = document.getElementById('phone-input-error');
    const badge = document.getElementById('detected-provider-badge');
    if (!input) return;

    const raw = input.value.replace(/\D/g, '');
    if (input.value !== raw) input.value = raw;

    const provider = U.detectProvider(raw);
    state.selectedProvider = provider;

    // Highlight provider card
    document.querySelectorAll('.provider-card').forEach((card) => {
      const isMatch = provider && card.dataset.providerCard === provider.id;
      card.className = `provider-card p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all min-h-[72px] ${
        isMatch ? provider.ringClass : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-emerald-500'
      }`;
    });

    if (badge) {
      if (provider) {
        badge.textContent = provider.name;
        badge.className = `px-2.5 py-1 rounded-full text-xs font-bold ${provider.badgeClass}`;
      } else {
        badge.className = 'hidden';
      }
    }

    if (!raw) {
      errEl.classList.add('hidden');
      updatePulsaPreview();
      return;
    }

    const res = U.validatePhone(raw);
    if (!res.valid) {
      errEl.textContent = res.message;
      errEl.classList.remove('hidden');
    } else if (!provider) {
      errEl.textContent = 'Prefix nomor HP tidak dikenali oleh 6 operator yang didukung.';
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }

    updatePulsaPreview();
  }

  function updatePulsaPreview() {
    const preview = document.getElementById('pulsa-preview-card');
    const input = document.getElementById('input-phone-number');
    if (!preview || !input) return;

    const phone = input.value.trim();
    const validPhone = U.validatePhone(phone).valid && state.selectedProvider;

    if (!state.selectedProduct || !validPhone) {
      preview.classList.add('hidden');
      return;
    }

    preview.classList.remove('hidden');
    const pill = document.getElementById('preview-provider-pill');
    if (pill) {
      pill.textContent = state.selectedProvider.name;
      pill.className = `px-2.5 py-1 rounded-full text-xs font-bold ${state.selectedProvider.badgeClass}`;
    }

    document.getElementById('preview-phone').textContent = phone;
    document.getElementById('preview-product').textContent = state.selectedProduct.name;
    document.getElementById('preview-price').textContent = U.formatRupiah(state.selectedProduct.price);
    document.getElementById('preview-admin').textContent = U.formatRupiah(state.selectedProduct.adminFee);
    document.getElementById('preview-total').textContent = U.formatRupiah(state.selectedProduct.total);
  }

  // ==================== PAYMENT MODAL & 3 METHODS ====================
  function openPaymentModal(payload) {
    state.pendingPayment = payload;
    state.selectedMethod = null;
    state.selectedVaBank = 'BCA';
    state.vaNumber = U.generateVANumber('BCA');
    state.tellerCode = U.generateTellerCode();

    document.getElementById('payment-summary-subtitle').textContent = `${payload.serviceName} • ${payload.customerDetail}`;
    document.getElementById('payment-modal-total').textContent = U.formatRupiah(payload.amount);
    document.getElementById('payment-modal-saldo').textContent = U.formatRupiah(S.getSaldo());

    // Reset method cards
    document.querySelectorAll('.payment-method-card').forEach((card) => {
      card.classList.remove('is-selected');
    });
    ['method-detail-va', 'method-detail-qris', 'method-detail-teller'].forEach((id) => {
      document.getElementById(id).classList.add('hidden');
    });

    // Populate VA & Teller
    updateVaDisplay('BCA');
    document.getElementById('teller-code-display').textContent = state.tellerCode;

    // Clear any existing QRIS timer
    stopQrisTimer();

    openModal('modal-payment');
  }

  function selectPaymentMethod(method) {
    state.selectedMethod = method;
    document.querySelectorAll('.payment-method-card').forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.method === method);
    });

    document.getElementById('method-detail-va').classList.toggle('hidden', method !== 'va');
    document.getElementById('method-detail-qris').classList.toggle('hidden', method !== 'qris');
    document.getElementById('method-detail-teller').classList.toggle('hidden', method !== 'teller');

    if (method === 'qris') {
      renderQrisCode();
      startQrisTimer();
    } else {
      stopQrisTimer();
    }
  }

  function updateVaDisplay(bank) {
    state.selectedVaBank = bank;
    state.vaNumber = U.generateVANumber(bank);
    document.getElementById('va-bank-label').textContent = bank;
    document.getElementById('va-number-display').textContent = state.vaNumber;
    document.querySelectorAll('.va-bank-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.vaBank === bank);
    });
  }

  function renderQrisCode() {
    const wrap = document.getElementById('qris-canvas-wrap');
    if (!wrap) return;
    wrap.innerHTML = '';

    const payload = state.pendingPayment;
    const qrText = `BAYARKITA|QRIS|${payload.category}|${payload.amount}|${Date.now()}`;
    if (typeof QRCode !== 'undefined') {
      new QRCode(wrap, {
        text: qrText,
        width: 168,
        height: 168,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    } else {
      wrap.innerHTML = '<p class="text-xs text-rose-500 p-4">Library QRCode gagal dimuat.</p>';
    }
  }

  function startQrisTimer() {
    stopQrisTimer();
    state.qrisSecondsLeft = 300;
    const timerEl = document.getElementById('qris-timer');

    const updateText = () => {
      const m = String(Math.floor(state.qrisSecondsLeft / 60)).padStart(2, '0');
      const s = String(state.qrisSecondsLeft % 60).padStart(2, '0');
      if (timerEl) timerEl.textContent = `${m}:${s}`;
    };

    updateText();
    state.qrisTimerId = setInterval(() => {
      state.qrisSecondsLeft -= 1;
      if (state.qrisSecondsLeft <= 0) {
        stopQrisTimer();
        if (timerEl) timerEl.textContent = '00:00';
        U.showToast('Waktu QRIS habis. Kode QRIS diperbarui otomatis.', 'warning');
        renderQrisCode();
        startQrisTimer();
        return;
      }
      updateText();
    }, 1000);
  }

  function stopQrisTimer() {
    if (state.qrisTimerId) {
      clearInterval(state.qrisTimerId);
      state.qrisTimerId = null;
    }
  }

  function handleConfirmPayment() {
    if (!state.pendingPayment) return;

    if (!state.selectedMethod) {
      U.showToast('Silakan pilih salah satu metode pembayaran terlebih dahulu.', 'warning');
      return;
    }

    const total = state.pendingPayment.amount;
    if (S.getSaldo() < total) {
      U.showToast('Saldo simulasi tidak mencukupi! Silakan Isi Saldo terlebih dahulu.', 'error');
      return;
    }

    const methodLabels = {
      va: `Virtual Account ${state.selectedVaBank} (${state.vaNumber})`,
      qris: 'QRIS Instant',
      teller: `Teller / Kasir (${state.tellerCode})`
    };

    U.showLoading('Memproses pembayaran...');
    setTimeout(() => {
      U.hideLoading();

      const p = state.pendingPayment;
      S.deductSaldo(p.amount);

      // Update status Lunas di localStorage sesuai jenis layanan
      if (p.refContext.type === 'bill') {
        S.markBillPaid(p.refContext.billCat, p.refContext.billId);
        const updated = S.findBill(p.refContext.billCat, p.refContext.billId);
        if (updated) {
          state.currentBillResult = updated;
          renderBillResultCard(updated);
        }
      } else if (p.refContext.type === 'spp-nim') {
        S.markSppInstallmentsPaid(p.refContext.nim, p.refContext.installmentIds);
        state.selectedSppIds.clear();
        const updatedNim = S.findSppByNim(p.refContext.nim);
        if (updatedNim) {
          state.currentSppNimData = updatedNim;
          renderSppNimResult(updatedNim);
        }
      } else if (p.refContext.type === 'spp-code') {
        S.markSppCodePaid(p.refContext.code);
        const updatedCode = S.findSppByCode(p.refContext.code);
        if (updatedCode) {
          state.currentSppCodeData = updatedCode;
          renderSppCodeResult(updatedCode);
        }
      }

      const trx = {
        ref: U.generateRefNumber(),
        date: new Date().toISOString(),
        category: p.category,
        serviceName: p.serviceName,
        customerDetail: p.customerDetail,
        method: methodLabels[state.selectedMethod],
        total: p.amount,
        status: 'BERHASIL'
      };

      S.addTransaction(trx);
      renderSaldoUI();
      closeModal('modal-payment');
      U.showToast('Pembayaran berhasil! Struk digital siap digunakan.', 'success');
      openReceiptModal(trx);
    }, 1250);
  }

  // ==================== RECEIPT MODAL & PDF ====================
  function openReceiptModal(trx) {
    state.activeReceipt = trx;
    document.getElementById('receipt-total').textContent = U.formatRupiah(trx.total);

    const rows = [
      ['No. Referensi', trx.ref, true],
      ['Tanggal & Jam', U.formatDateID(trx.date), false],
      ['Kategori', trx.category, false],
      ['Layanan', trx.serviceName, false],
      ['Detail Pelanggan', trx.customerDetail, false],
      ['Metode Bayar', trx.method, false],
      ['Status', trx.status, true]
    ];

    document.getElementById('receipt-details').innerHTML = rows.map(([k, v, mono]) => `
      <div class="flex items-start justify-between gap-3">
        <span class="text-slate-500 dark:text-slate-400 shrink-0">${U.escapeHtml(k)}</span>
        <span class="text-right font-semibold text-slate-900 dark:text-white ${mono ? 'font-mono' : ''} ${v === 'BERHASIL' ? 'text-emerald-600 dark:text-emerald-400 font-extrabold' : ''}">${U.escapeHtml(v)}</span>
      </div>
    `).join('');

    openModal('modal-receipt');
  }

  function downloadReceiptPDF() {
    const trx = state.activeReceipt;
    if (!trx) return;

    if (!window.jspdf || !window.jspdf.jsPDF) {
      U.showToast('Library jsPDF gagal dimuat.', 'error');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a5' });

    // Header
    doc.setFillColor(5, 150, 105);
    doc.rect(0, 0, 148, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('BayarKita', 14, 13);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Bukti Pembayaran Digital Sah', 14, 20);

    // Total
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.text('TOTAL PEMBAYARAN', 74, 40, { align: 'center' });
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    doc.text(U.formatRupiah(trx.total), 74, 49, { align: 'center' });

    // Divider
    doc.setDrawColor(203, 213, 225);
    doc.line(14, 56, 134, 56);

    // Details
    doc.setFontSize(9.5);
    const items = [
      ['No. Referensi', trx.ref],
      ['Tanggal & Jam', U.formatDateID(trx.date)],
      ['Kategori', trx.category],
      ['Layanan', trx.serviceName],
      ['Detail Pelanggan', trx.customerDetail],
      ['Metode Bayar', trx.method],
      ['Status', trx.status]
    ];

    let y = 66;
    items.forEach(([label, val]) => {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(label, 14, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      const wrapped = doc.splitTextToSize(String(val), 72);
      doc.text(wrapped, 134, y, { align: 'right' });
      y += Math.max(8, wrapped.length * 5 + 3);
    });

    doc.line(14, y + 2, 134, y + 2);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(148, 163, 184);
    doc.text('Simpan dokumen ini sebagai bukti transaksi yang sah.', 74, y + 10, { align: 'center' });

    doc.save(`Struk-BayarKita-${trx.ref}.pdf`);
    U.showToast('Struk PDF berhasil diunduh.', 'success');
  }

  // ==================== RIWAYAT & CHART.JS ====================
  function renderHistoryView() {
    const all = S.getTransactions();
    const searchVal = (document.getElementById('input-history-search')?.value || '').trim().toLowerCase();
    const filterCat = document.getElementById('select-history-filter')?.value || 'all';

    const filtered = all.filter((t) => {
      const catOk = filterCat === 'all' || t.category === filterCat;
      const textOk =
        !searchVal ||
        t.ref.toLowerCase().includes(searchVal) ||
        t.serviceName.toLowerCase().includes(searchVal) ||
        t.customerDetail.toLowerCase().includes(searchVal);
      return catOk && textOk;
    });

    const container = document.getElementById('history-container');
    if (container) {
      if (!filtered.length) {
        container.innerHTML = `
          <div class="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
            <i class="fa-solid fa-folder-open text-3xl text-slate-400 mb-3" aria-hidden="true"></i>
            <h3 class="text-base font-bold text-slate-800 dark:text-slate-100">Tidak Ada Riwayat Transaksi</h3>
            <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Belum ada transaksi yang sesuai dengan filter atau pencarian Anda.</p>
          </div>
        `;
      } else {
        const mobileCards = filtered.map((t) => `
          <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">${U.escapeHtml(t.category)}</span>
              <span class="text-[11px] font-mono text-slate-400">${U.escapeHtml(t.ref)}</span>
            </div>
            <div>
              <p class="text-sm font-bold text-slate-900 dark:text-white">${U.escapeHtml(t.serviceName)}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">${U.escapeHtml(t.customerDetail)}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">${U.formatDateID(t.date)}</p>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span class="text-base font-extrabold font-mono text-emerald-600 dark:text-emerald-400">${U.formatRupiah(t.total)}</span>
              <button type="button" data-open-receipt="${U.escapeHtml(t.ref)}" class="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-bold text-slate-700 dark:text-slate-200 min-h-[38px]">
                Lihat Struk
              </button>
            </div>
          </div>
        `).join('');

        const desktopRows = filtered.map((t) => `
          <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <td class="py-3.5 px-4 text-xs font-mono text-slate-600 dark:text-slate-300">${U.escapeHtml(t.ref)}</td>
            <td class="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">${U.formatDateID(t.date)}</td>
            <td class="py-3.5 px-4"><span class="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold">${U.escapeHtml(t.category)}</span></td>
            <td class="py-3.5 px-4">
              <p class="text-sm font-bold text-slate-900 dark:text-white">${U.escapeHtml(t.serviceName)}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">${U.escapeHtml(t.customerDetail)}</p>
            </td>
            <td class="py-3.5 px-4 text-sm font-extrabold font-mono text-slate-900 dark:text-white text-right">${U.formatRupiah(t.total)}</td>
            <td class="py-3.5 px-4 text-center">
              <button type="button" data-open-receipt="${U.escapeHtml(t.ref)}" class="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-bold">Lihat Struk</button>
            </td>
          </tr>
        `).join('');

        container.innerHTML = `
          <div class="md:hidden space-y-3">${mobileCards}</div>
          <div class="hidden md:block rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-50 dark:bg-slate-800/80 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th class="py-3 px-4">No. Ref</th>
                  <th class="py-3 px-4">Tanggal</th>
                  <th class="py-3 px-4">Kategori</th>
                  <th class="py-3 px-4">Layanan & Detail</th>
                  <th class="py-3 px-4 text-right">Total</th>
                  <th class="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>${desktopRows}</tbody>
            </table>
          </div>
        `;
      }
    }

    renderSpendingChart();
  }

  function renderSpendingChart() {
    const chartSection = document.getElementById('chart-section');
    const canvas = document.getElementById('spending-chart');
    const all = S.getTransactions();

    if (!chartSection || !canvas) return;

    if (!all.length || typeof Chart === 'undefined') {
      chartSection.classList.add('hidden');
      if (state.spendingChart) {
        state.spendingChart.destroy();
        state.spendingChart = null;
      }
      return;
    }

    chartSection.classList.remove('hidden');

    const totalsByCat = {};
    all.forEach((t) => {
      totalsByCat[t.category] = (totalsByCat[t.category] || 0) + (Number(t.total) || 0);
    });

    const labels = Object.keys(totalsByCat);
    const values = Object.values(totalsByCat);
    const isDark = document.documentElement.classList.contains('dark');

    if (state.spendingChart) {
      state.spendingChart.destroy();
    }

    state.spendingChart = new Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total Pengeluaran (Rp)',
            data: values,
            backgroundColor: ['#059669', '#0d9488', '#0284c7', '#e11d48', '#d97706', '#7c3aed'],
            borderRadius: 8,
            maxBarThickness: 48
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => U.formatRupiah(ctx.raw)
            }
          }
        },
        scales: {
          x: {
            ticks: { color: isDark ? '#cbd5e1' : '#475569', font: { weight: 'bold' } },
            grid: { display: false }
          },
          y: {
            ticks: {
              color: isDark ? '#94a3b8' : '#64748b',
              callback: (v) => U.formatRupiah(v)
            },
            grid: { color: isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.06)' }
          }
        }
      }
    });
  }

  // ==================== FAQ ====================
  function renderFAQ() {
    const list = document.getElementById('faq-list');
    if (!list) return;
    list.innerHTML = D.FAQS.map((item, i) => `
      <details class="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4" ${i === 0 ? 'open' : ''}>
        <summary class="flex items-center justify-between gap-2 cursor-pointer font-bold text-sm text-slate-900 dark:text-white list-none">
          <span>${U.escapeHtml(item.q)}</span>
          <i class="fa-solid fa-chevron-down text-xs text-slate-400 group-open:rotate-180 transition-transform" aria-hidden="true"></i>
        </summary>
        <p class="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${U.escapeHtml(item.a)}</p>
      </details>
    `).join('');
  }

  // ==================== MODAL HELPERS ====================
  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('hidden');
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
    if (id === 'modal-payment') {
      stopQrisTimer();
    }
  }

  function renderSkeletonCard() {
    return `
      <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 animate-pulse">
        <div class="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div class="h-6 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
        <div class="grid grid-cols-2 gap-3 pt-2">
          <div class="h-10 bg-slate-200 dark:bg-slate-800 rounded"></div>
          <div class="h-10 bg-slate-200 dark:bg-slate-800 rounded"></div>
        </div>
        <div class="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
    `;
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Navigation buttons
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.nav));
    });

    // Quick goto buttons
    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        switchView(gotoBtn.dataset.goto);
        return;
      }

      const quickSvc = e.target.closest('[data-quick-service]');
      if (quickSvc) {
        const svc = quickSvc.dataset.quickService;
        if (svc === 'spp') switchView('spp');
        else if (svc === 'pulsa') switchView('pulsa');
        else {
          state.billCategory = svc;
          switchView('tagihan');
          renderBillCategoryUI();
        }
        return;
      }

      // Open receipt from dashboard or history
      const receiptBtn = e.target.closest('[data-open-receipt]');
      if (receiptBtn) {
        const ref = receiptBtn.dataset.openReceipt;
        const trx = S.getTransactions().find((t) => t.ref === ref);
        if (trx) openReceiptModal(trx);
        return;
      }

      // Close modal buttons
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }

      // Click backdrop to close modal
      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
      }
    });

    // Escape key closes open modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => closeModal(m.id));
      }
    });

    // Theme toggles
    document.getElementById('btn-theme-desktop')?.addEventListener('click', toggleTheme);
    document.getElementById('btn-theme-mobile')?.addEventListener('click', toggleTheme);

    // Saldo hide/show & topup
    document.getElementById('btn-toggle-saldo')?.addEventListener('click', () => {
      S.setHideSaldo(!S.getHideSaldo());
      renderSaldoUI();
    });

    const openTopup = () => {
      document.getElementById('input-topup-amount').value = '';
      openModal('modal-topup');
    };
    document.getElementById('btn-topup-card')?.addEventListener('click', openTopup);
    document.getElementById('btn-topup-header')?.addEventListener('click', openTopup);

    document.querySelectorAll('.topup-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('input-topup-amount').value = btn.dataset.topupAmount;
      });
    });

    document.getElementById('form-topup')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = Number(document.getElementById('input-topup-amount').value);
      if (!val || val < 10000) {
        U.showToast('Minimal isi saldo adalah Rp10.000.', 'warning');
        return;
      }
      S.addSaldo(val);
      renderSaldoUI();
      closeModal('modal-topup');
      U.showToast(`Saldo berhasil ditambah ${U.formatRupiah(val)}!`, 'success');
    });

    // Profile modal
    const openProfile = () => {
      const u = S.getUser();
      document.getElementById('input-profile-name').value = u.name;
      document.getElementById('input-profile-email').value = u.email;
      openModal('modal-profile');
    };
    document.getElementById('btn-profile-desktop')?.addEventListener('click', openProfile);
    document.getElementById('btn-profile-mobile')?.addEventListener('click', openProfile);
    document.getElementById('form-profile')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('input-profile-name').value.trim();
      const email = document.getElementById('input-profile-email').value.trim();
      if (!name || !email) return;
      S.setUser({ name, email });
      renderUserUI();
      closeModal('modal-profile');
      U.showToast('Profil pengguna berhasil diperbarui.', 'success');
    });

    // FAQ modal
    document.getElementById('btn-faq-desktop')?.addEventListener('click', () => openModal('modal-faq'));
    document.getElementById('btn-faq-mobile')?.addEventListener('click', () => openModal('modal-faq'));

    // Promo carousel controls
    document.getElementById('promo-prev')?.addEventListener('click', () => {
      goToPromo(state.promoIndex - 1);
      startPromoAutoplay();
    });
    document.getElementById('promo-next')?.addEventListener('click', () => {
      goToPromo(state.promoIndex + 1);
      startPromoAutoplay();
    });
    document.getElementById('promo-dots')?.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-promo-dot]');
      if (dot) {
        goToPromo(Number(dot.dataset.promoDot));
        startPromoAutoplay();
      }
    });

    // Tagihan Umum events
    document.querySelectorAll('.bill-cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.billCategory = tab.dataset.billCat;
        renderBillCategoryUI();
      });
    });

    document.getElementById('input-bill-number')?.addEventListener('input', validateBillInputRealtime);
    document.getElementById('form-cek-tagihan')?.addEventListener('submit', handleCheckBillSubmit);

    document.getElementById('bill-dummy-chips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-dummy-bill]');
      if (chip) {
        const input = document.getElementById('input-bill-number');
        input.value = chip.dataset.dummyBill;
        validateBillInputRealtime();
      }
    });

    document.getElementById('bill-result-container')?.addEventListener('click', (e) => {
      if (e.target.closest('#btn-pay-bill')) {
        const b = state.currentBillResult;
        if (!b) return;
        if (b.status === 'Lunas') {
          U.showToast('Tagihan ini sudah lunas!', 'warning');
          return;
        }
        const total = b.amount + (b.fine || 0);
        openPaymentModal({
          category: b.category,
          serviceName: b.provider,
          customerDetail: `${b.customerName} (${b.id})`,
          amount: total,
          refContext: { type: 'bill', billCat: state.billCategory, billId: b.id }
        });
      }
    });

    // SPP events
    document.querySelectorAll('.spp-mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchSppMode(tab.dataset.sppMode));
    });

    document.getElementById('input-spp-nim')?.addEventListener('input', () => {
      const input = document.getElementById('input-spp-nim');
      const errEl = document.getElementById('spp-nim-error');
      const val = input.value.trim();
      if (!val) {
        errEl.classList.add('hidden');
        return;
      }
      const res = U.validateNim(val);
      if (!res.valid) {
        errEl.textContent = res.message;
        errEl.classList.remove('hidden');
      } else {
        errEl.classList.add('hidden');
      }
    });

    document.getElementById('form-cek-nim')?.addEventListener('submit', handleCheckNimSubmit);
    document.getElementById('form-cek-kode')?.addEventListener('submit', handleCheckKodeSubmit);

    document.getElementById('spp-nim-chips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-dummy-nim]');
      if (chip) {
        document.getElementById('input-spp-nim').value = chip.dataset.dummyNim;
        document.getElementById('spp-nim-error').classList.add('hidden');
      }
    });

    document.getElementById('spp-kode-chips')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-dummy-kode]');
      if (chip) {
        document.getElementById('input-spp-kode').value = chip.dataset.dummyKode;
        document.getElementById('spp-kode-error').classList.add('hidden');
      }
    });

    // Sync checkboxes between mobile & desktop SPP views
    document.getElementById('spp-nim-result')?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-spp-check]');
      if (!cb) return;
      const id = cb.dataset.sppCheck;
      if (cb.checked) state.selectedSppIds.add(id);
      else state.selectedSppIds.delete(id);

      document.querySelectorAll(`[data-spp-check="${id}"]`).forEach((el) => {
        el.checked = cb.checked;
      });
      updateSppStickyBar();
    });

    document.getElementById('btn-pay-spp-selected')?.addEventListener('click', () => {
      if (!state.currentSppNimData || state.selectedSppIds.size === 0) {
        U.showToast('Pilih minimal satu cicilan SPP yang belum lunas.', 'warning');
        return;
      }
      const items = state.currentSppNimData.installments.filter((i) =>
        state.selectedSppIds.has(i.id) && i.status !== 'Lunas'
      );
      if (!items.length) {
        U.showToast('Cicilan yang dipilih sudah lunas.', 'warning');
        return;
      }
      const total = items.reduce((s, i) => s + i.amount, 0);
      openPaymentModal({
        category: 'SPP',
        serviceName: `SPP Kuliah (${items.length} Cicilan)`,
        customerDetail: `${state.currentSppNimData.studentName} (${state.currentSppNimData.nim})`,
        amount: total,
        refContext: {
          type: 'spp-nim',
          nim: state.currentSppNimData.nim,
          installmentIds: items.map((i) => i.id)
        }
      });
    });

    document.getElementById('spp-kode-result')?.addEventListener('click', (e) => {
      if (e.target.closest('#btn-pay-spp-code')) {
        const item = state.currentSppCodeData;
        if (!item) return;
        if (item.status === 'Lunas') {
          U.showToast('Tagihan kuliah ini sudah lunas!', 'warning');
          return;
        }
        openPaymentModal({
          category: 'SPP',
          serviceName: `${item.description} (${item.semester})`,
          customerDetail: `${item.studentName} • Kode ${item.code}`,
          amount: item.amount,
          refContext: { type: 'spp-code', code: item.code }
        });
      }
    });

    // Pulsa & Data events
    document.getElementById('input-phone-number')?.addEventListener('input', handlePhoneInput);

    document.getElementById('provider-grid')?.addEventListener('click', (e) => {
      const card = e.target.closest('[data-provider-card]');
      if (!card) return;
      const prov = D.PROVIDERS.find((p) => p.id === card.dataset.providerCard);
      if (prov) {
        document.getElementById('input-phone-number').value = prov.sampleNumber;
        handlePhoneInput();
      }
    });

    document.querySelectorAll('.pulsa-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.pulsaTab = tab.dataset.pulsaTab;
        document.querySelectorAll('.pulsa-tab').forEach((t) => {
          t.setAttribute('aria-selected', t.dataset.pulsaTab === state.pulsaTab ? 'true' : 'false');
        });
        document.getElementById('pulsa-panel-pulsa').classList.toggle('hidden', state.pulsaTab !== 'pulsa');
        document.getElementById('pulsa-panel-data').classList.toggle('hidden', state.pulsaTab !== 'data');
      });
    });

    document.getElementById('pulsa-nominal-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pulsa-nominal]');
      if (!btn) return;
      document.querySelectorAll('.pulsa-product-btn').forEach((b) => b.classList.remove('border-emerald-500', 'ring-2', 'ring-emerald-500/20'));
      btn.classList.add('border-emerald-500', 'ring-2', 'ring-emerald-500/20');

      const nominal = Number(btn.dataset.pulsaNominal);
      const price = Number(btn.dataset.pulsaPrice);
      state.selectedProduct = {
        type: 'pulsa',
        name: `Pulsa ${U.formatRupiah(nominal)}`,
        price: nominal,
        adminFee: price - nominal,
        total: price
      };
      updatePulsaPreview();
    });

    document.getElementById('btn-select-custom-pulsa')?.addEventListener('click', () => {
      const input = document.getElementById('input-pulsa-custom');
      const errEl = document.getElementById('pulsa-custom-error');
      const val = Number(input.value);
      if (!val || val < 5000 || val > 1000000) {
        errEl.textContent = 'Nominal custom wajib antara Rp5.000 hingga Rp1.000.000.';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      document.querySelectorAll('.pulsa-product-btn').forEach((b) => b.classList.remove('border-emerald-500', 'ring-2', 'ring-emerald-500/20'));
      const adminFee = 1500;
      state.selectedProduct = {
        type: 'pulsa',
        name: `Pulsa Custom ${U.formatRupiah(val)}`,
        price: val,
        adminFee,
        total: val + adminFee
      };
      updatePulsaPreview();
    });

    document.getElementById('paket-data-grid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-paket-id]');
      if (!btn) return;
      document.querySelectorAll('.pulsa-product-btn').forEach((b) => b.classList.remove('border-emerald-500', 'ring-2', 'ring-emerald-500/20'));
      btn.classList.add('border-emerald-500', 'ring-2', 'ring-emerald-500/20');

      const pkt = D.PAKET_DATA.find((d) => d.id === btn.dataset.paketId);
      if (!pkt) return;
      const adminFee = 1500;
      state.selectedProduct = {
        type: 'data',
        name: `${pkt.name} (${pkt.quota})`,
        price: pkt.price,
        adminFee,
        total: pkt.price + adminFee
      };
      updatePulsaPreview();
    });

    document.getElementById('btn-pay-pulsa')?.addEventListener('click', () => {
      const phone = document.getElementById('input-phone-number').value.trim();
      const phoneCheck = U.validatePhone(phone);
      if (!phoneCheck.valid || !state.selectedProvider) {
        U.showToast('Masukkan nomor HP yang valid dan dikenali operatornya.', 'error');
        return;
      }
      if (!state.selectedProduct) {
        U.showToast('Pilih nominal pulsa atau paket data terlebih dahulu.', 'warning');
        return;
      }
      openPaymentModal({
        category: 'Pulsa',
        serviceName: `${state.selectedProvider.name} — ${state.selectedProduct.name}`,
        customerDetail: phone,
        amount: state.selectedProduct.total,
        refContext: { type: 'pulsa' }
      });
    });

    // Payment modal triggers
    document.querySelectorAll('.payment-method-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.payment-method-card');
        if (card) selectPaymentMethod(card.dataset.method);
      });
    });

    document.querySelectorAll('.va-bank-btn').forEach((btn) => {
      btn.addEventListener('click', () => updateVaDisplay(btn.dataset.vaBank));
    });

    document.getElementById('btn-copy-va')?.addEventListener('click', () => {
      U.copyToClipboard(state.vaNumber, `No. VA ${state.selectedVaBank}`);
    });

    document.getElementById('btn-copy-teller')?.addEventListener('click', () => {
      U.copyToClipboard(state.tellerCode, 'Kode Pembayaran');
    });

    document.getElementById('btn-confirm-pay')?.addEventListener('click', handleConfirmPayment);

    // Receipt actions
    document.getElementById('btn-print-receipt')?.addEventListener('click', () => window.print());
    document.getElementById('btn-download-pdf')?.addEventListener('click', downloadReceiptPDF);

    // History filter, search & clear
    document.getElementById('input-history-search')?.addEventListener('input', renderHistoryView);
    document.getElementById('select-history-filter')?.addEventListener('change', renderHistoryView);

    document.getElementById('btn-clear-history')?.addEventListener('click', () => {
      if (!S.getTransactions().length) {
        U.showToast('Riwayat transaksi sudah kosong.', 'info');
        return;
      }
      openModal('modal-confirm');
    });

    document.getElementById('btn-confirm-clear-history')?.addEventListener('click', () => {
      S.clearTransactions();
      closeModal('modal-confirm');
      renderSaldoUI();
      renderHistoryView();
      U.showToast('Seluruh riwayat transaksi berhasil dihapus.', 'success');
    });
  }
})();

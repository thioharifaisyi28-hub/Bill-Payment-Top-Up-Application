/**
 * js/utils.js
 * Formatter Rupiah, tanggal Indonesia, generator nomor VA/kode bayar,
 * validator regex, toast notification, dan loading helper.
 */

window.BayarKitaUtils = (() => {
  function formatRupiah(amount) {
    const num = Math.round(Number(amount) || 0);
    return 'Rp' + num.toLocaleString('id-ID');
  }

  function formatDateID(isoString) {
    const date = isoString ? new Date(isoString) : new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = String(date.getDate()).padStart(2, '0');
    const m = months[date.getMonth()];
    const y = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${d} ${m} ${y}, ${hh}:${mm} WIB`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getInitials(name) {
    const parts = String(name || 'BK').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function generateRefNumber() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `BK-${y}${m}${d}-${rand}`;
  }

  function generateVANumber(bank) {
    const prefixMap = {
      BCA: '3901',
      BNI: '8808',
      Mandiri: '8900',
      BRI: '2621'
    };
    const prefix = prefixMap[bank] || '3901';
    const rand = Math.floor(1000000000 + Math.random() * 8999999999);
    return `${prefix}${rand}`;
  }

  function generateTellerCode() {
    const rand = Math.floor(10000000 + Math.random() * 89999999);
    return `BYR-${rand}`;
  }

  // Validator Tagihan Umum
  function validateBillNumber(category, rawValue) {
    const val = String(rawValue || '').trim();
    if (!val) {
      return { valid: false, message: 'Nomor pelanggan / referensi wajib diisi.' };
    }
    if (category === 'seminar') {
      if (!/^[A-Za-z0-9]{8,12}$/.test(val)) {
        return {
          valid: false,
          message: 'Kode Seminar/Event wajib 8–12 karakter alfanumerik (tanpa spasi atau simbol).'
        };
      }
      return { valid: true, value: val.toUpperCase() };
    }
    // PLN, PDAM, Internet: wajib 8-12 digit angka
    if (!/^\d{8,12}$/.test(val)) {
      return {
        valid: false,
        message: 'Nomor pelanggan wajib 8–12 digit dan hanya boleh berisi angka.'
      };
    }
    return { valid: true, value: val };
  }

  // Validator NIM: ketat 12 digit angka
  function validateNim(rawValue) {
    const val = String(rawValue || '').trim();
    if (!val) {
      return { valid: false, message: 'NIM wajib diisi.' };
    }
    if (!/^\d{12}$/.test(val)) {
      return { valid: false, message: 'NIM wajib terdiri dari tepat 12 digit angka.' };
    }
    return { valid: true, value: val };
  }

  // Validator Nomor HP: 10-13 digit, wajib diawali 08
  function validatePhone(rawValue) {
    const val = String(rawValue || '').trim();
    if (!val) {
      return { valid: false, message: 'Nomor HP wajib diisi.' };
    }
    if (!/^08\d{8,11}$/.test(val)) {
      return {
        valid: false,
        message: 'Nomor HP wajib 10–13 digit angka dan diawali dengan 08.'
      };
    }
    return { valid: true, value: val };
  }

  function detectProvider(phone) {
    const clean = String(phone || '').trim();
    if (clean.length < 4) return null;
    const prefix4 = clean.slice(0, 4);
    const providers = window.BayarKitaData.PROVIDERS;
    return providers.find((p) => p.prefixes.includes(prefix4)) || null;
  }

  // Toast Notification
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const styles = {
      success: {
        bg: 'bg-emerald-600 text-white border-emerald-500',
        icon: 'fa-circle-check'
      },
      error: {
        bg: 'bg-rose-600 text-white border-rose-500',
        icon: 'fa-circle-xmark'
      },
      warning: {
        bg: 'bg-amber-500 text-slate-950 border-amber-400',
        icon: 'fa-triangle-exclamation'
      },
      info: {
        bg: 'bg-slate-800 text-white border-slate-700 dark:bg-slate-700',
        icon: 'fa-circle-info'
      }
    };

    const cfg = styles[type] || styles.info;
    const toast = document.createElement('div');
    toast.className = `toast-item pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-semibold ${cfg.bg}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <i class="fa-solid ${cfg.icon} text-base shrink-0" aria-hidden="true"></i>
      <span class="flex-1">${escapeHtml(message)}</span>
      <button type="button" class="opacity-80 hover:opacity-100 p-1" aria-label="Tutup notifikasi">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    `;

    const closeBtn = toast.querySelector('button');
    closeBtn.addEventListener('click', () => toast.remove());

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 200ms ease';
        setTimeout(() => toast.remove(), 220);
      }
    }, 3600);
  }

  function showLoading(text = 'Memproses...') {
    const overlay = document.getElementById('loading-overlay');
    const label = document.getElementById('loading-text');
    if (label) label.textContent = text;
    if (overlay) overlay.classList.remove('hidden');
  }

  function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  async function copyToClipboard(text, label = 'Teks') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(`${label} berhasil disalin: ${text}`, 'success');
    } catch {
      showToast(`Gagal menyalin ${label}.`, 'error');
    }
  }

  return {
    formatRupiah,
    formatDateID,
    escapeHtml,
    getInitials,
    generateRefNumber,
    generateVANumber,
    generateTellerCode,
    validateBillNumber,
    validateNim,
    validatePhone,
    detectProvider,
    showToast,
    showLoading,
    hideLoading,
    copyToClipboard
  };
})();

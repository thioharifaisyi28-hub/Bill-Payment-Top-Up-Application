/**
 * js/storage.js
 * Manajemen state aplikasi & sinkronisasi localStorage untuk:
 * saldo, status tagihan umum, status SPP/kode tagihan, riwayat transaksi, tema, dan profil user.
 */

window.BayarKitaStorage = (() => {
  const STORAGE_KEYS = {
    SALDO: 'bayarkita_saldo_v1',
    HIDE_SALDO: 'bayarkita_hide_saldo_v1',
    THEME: 'bayarkita_theme_v1',
    USER: 'bayarkita_user_v1',
    TRANSACTIONS: 'bayarkita_transactions_v1',
    BILLS: 'bayarkita_bills_v1',
    SPP_NIM: 'bayarkita_spp_nim_v1',
    SPP_CODE: 'bayarkita_spp_code_v1'
  };

  const DEFAULT_SALDO = 10000000;
  const DEFAULT_USER = {
    name: 'Rafli Thio',
    email: 'rafli@bayarkita.id'
  };

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error('Gagal menyimpan ke localStorage:', err);
    }
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Inisialisasi data tagihan default jika belum ada di localStorage
  function getInitialBills() {
    const D = window.BayarKitaData;
    return {
      pln: cloneData(D.BILLS_PLN),
      pdam: cloneData(D.BILLS_PDAM),
      internet: cloneData(D.BILLS_INTERNET),
      seminar: cloneData(D.BILLS_SEMINAR)
    };
  }

  function getSaldo() {
    const val = safeParse(STORAGE_KEYS.SALDO, null);
    if (typeof val === 'number' && !Number.isNaN(val)) return val;
    safeSave(STORAGE_KEYS.SALDO, DEFAULT_SALDO);
    return DEFAULT_SALDO;
  }

  function setSaldo(newSaldo) {
    const clean = Math.max(0, Math.round(Number(newSaldo) || 0));
    safeSave(STORAGE_KEYS.SALDO, clean);
    return clean;
  }

  function addSaldo(amount) {
    return setSaldo(getSaldo() + Number(amount || 0));
  }

  function deductSaldo(amount) {
    const current = getSaldo();
    const next = Math.max(0, current - Number(amount || 0));
    return setSaldo(next);
  }

  function getHideSaldo() {
    return Boolean(safeParse(STORAGE_KEYS.HIDE_SALDO, false));
  }

  function setHideSaldo(flag) {
    safeSave(STORAGE_KEYS.HIDE_SALDO, Boolean(flag));
  }

  function getTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  function getUser() {
    const u = safeParse(STORAGE_KEYS.USER, null);
    if (u && u.name && u.email) return u;
    safeSave(STORAGE_KEYS.USER, DEFAULT_USER);
    return cloneData(DEFAULT_USER);
  }

  function setUser(user) {
    const clean = {
      name: String(user.name || DEFAULT_USER.name).trim(),
      email: String(user.email || DEFAULT_USER.email).trim()
    };
    safeSave(STORAGE_KEYS.USER, clean);
    return clean;
  }

  function getTransactions() {
    const list = safeParse(STORAGE_KEYS.TRANSACTIONS, []);
    return Array.isArray(list) ? list : [];
  }

  function addTransaction(trx) {
    const list = getTransactions();
    list.unshift(trx);
    safeSave(STORAGE_KEYS.TRANSACTIONS, list);
    return list;
  }

  function clearTransactions() {
    safeSave(STORAGE_KEYS.TRANSACTIONS, []);
  }

  // Tagihan Umum
  function getAllBills() {
    const saved = safeParse(STORAGE_KEYS.BILLS, null);
    if (saved && saved.pln && saved.pdam && saved.internet && saved.seminar) {
      return saved;
    }
    const init = getInitialBills();
    safeSave(STORAGE_KEYS.BILLS, init);
    return init;
  }

  function findBill(categoryKey, id) {
    const all = getAllBills();
    const bucket = all[categoryKey] || {};
    return bucket[id] || null;
  }

  function markBillPaid(categoryKey, id) {
    const all = getAllBills();
    if (all[categoryKey] && all[categoryKey][id]) {
      all[categoryKey][id].status = 'Lunas';
      safeSave(STORAGE_KEYS.BILLS, all);
    }
  }

  // SPP via NIM
  function getAllSppNim() {
    const saved = safeParse(STORAGE_KEYS.SPP_NIM, null);
    if (saved) return saved;
    const init = cloneData(window.BayarKitaData.SPP_BY_NIM);
    safeSave(STORAGE_KEYS.SPP_NIM, init);
    return init;
  }

  function findSppByNim(nim) {
    const all = getAllSppNim();
    return all[nim] || null;
  }

  function markSppInstallmentsPaid(nim, installmentIds) {
    const all = getAllSppNim();
    if (!all[nim]) return;
    const idSet = new Set(installmentIds);
    all[nim].installments.forEach((item) => {
      if (idSet.has(item.id)) {
        item.status = 'Lunas';
      }
    });
    safeSave(STORAGE_KEYS.SPP_NIM, all);
  }

  // SPP via Kode Tagihan
  function getAllSppCode() {
    const saved = safeParse(STORAGE_KEYS.SPP_CODE, null);
    if (saved) return saved;
    const init = cloneData(window.BayarKitaData.SPP_BY_CODE);
    safeSave(STORAGE_KEYS.SPP_CODE, init);
    return init;
  }

  function findSppByCode(code) {
    const all = getAllSppCode();
    return all[code] || null;
  }

  function markSppCodePaid(code) {
    const all = getAllSppCode();
    if (all[code]) {
      all[code].status = 'Lunas';
      safeSave(STORAGE_KEYS.SPP_CODE, all);
    }
  }

  return {
    getSaldo,
    setSaldo,
    addSaldo,
    deductSaldo,
    getHideSaldo,
    setHideSaldo,
    getTheme,
    setTheme,
    getUser,
    setUser,
    getTransactions,
    addTransaction,
    clearTransactions,
    findBill,
    markBillPaid,
    findSppByNim,
    markSppInstallmentsPaid,
    findSppByCode,
    markSppCodePaid
  };
})();

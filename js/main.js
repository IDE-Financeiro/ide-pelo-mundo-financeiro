// Ponto de entrada: liga os eventos e expõe as funções usadas nos onclick do HTML
import { fetchState } from './services/sync.js';
import { onMonthFilterChange } from './features/dashboard/month-filter.js';
import { exportExcel } from './features/export/excel.js';
import { renderTransactions } from './features/transactions/list.js';
import { setTxType, openTxModal, closeTxModal, initTransactionForm } from './features/transactions/form.js';
import { openDeleteModal, closeDeleteModal, confirmDelete } from './features/transactions/delete.js';
import { openSettingsModal, closeSettingsModal } from './features/settings/modal.js';
import { updateCaixaInicial, saveBudgets, toggleLockMonth, unlockMonth } from './features/settings/finance.js';
import { addCustomCategory, removeCustomCategory, saveWalletNames } from './features/settings/categories-wallets.js';
import { toggleDarkMode, togglePrivacyMode, initPreferences } from './ui/preferences.js';
import { downloadJsonBackup } from './features/export/backup.js';
import { changeMyPassword, logout, initLoginForm, initAuthObserver } from './services/auth.js';
import { saveAdminEmails } from './features/settings/admins.js';
import { createLoginId, copyLoginId, copyLoginMessage } from './features/settings/login-ids.js';
import { initIcons } from './ui/icons.js';
import { initAppMode } from './ui/app-mode.js';
import { initSession } from './ui/session.js';

Object.assign(window, {
  fetchState,
  onMonthFilterChange,
  exportExcel,
  renderTransactions,
  setTxType,
  openTxModal,
  closeTxModal,
  openDeleteModal,
  closeDeleteModal,
  confirmDelete,
  openSettingsModal,
  closeSettingsModal,
  updateCaixaInicial,
  saveBudgets,
  addCustomCategory,
  removeCustomCategory,
  saveWalletNames,
  toggleLockMonth,
  unlockMonth,
  toggleDarkMode,
  togglePrivacyMode,
  downloadJsonBackup,
  changeMyPassword,
  saveAdminEmails,
  createLoginId,
  copyLoginId,
  copyLoginMessage,
  logout,
});

initIcons();
initPreferences();
initSession();
initLoginForm();
initTransactionForm();
initAuthObserver();
initAppMode();

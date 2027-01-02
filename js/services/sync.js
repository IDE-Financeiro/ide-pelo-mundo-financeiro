import { onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { DEFAULT_CATEGORIES, DEFAULT_WALLET_NAMES } from '../config/constants.js';
import { state } from '../state/state.js';
import { showToast } from '../ui/toast.js';
import { applyCategoriesAndWalletsUI } from '../ui/options.js';
import { hideBoot, restorePlace } from '../ui/session.js';
import { configDocRef, txColRef, auditColRef } from './refs.js';
import { renderSummary } from '../features/dashboard/summary.js';
import { renderBudgets } from '../features/dashboard/budgets.js';
import { renderCharts } from '../features/dashboard/charts.js';
import { populateMonthFilter } from '../features/dashboard/month-filter.js';
import { renderTransactions } from '../features/transactions/list.js';
import { renderSettingsLists, renderAuditLogs } from '../features/settings/modal.js';

// Só tira o carregamento quando a configuração e os lançamentos já chegaram
const recebidos = new Set();
function marcarRecebido(nome) {
  recebidos.add(nome);
  if (recebidos.size < 2) return;
  hideBoot();
  restorePlace();
}

export function stopRealtimeSync() {
  recebidos.clear();
  if (state.unsubTx) {
    state.unsubTx();
    state.unsubTx = null;
  }
  if (state.unsubConfig) {
    state.unsubConfig();
    state.unsubConfig = null;
  }
  if (state.unsubAudit) {
    state.unsubAudit();
    state.unsubAudit = null;
  }
}

// ==================== SINCRONIZAÇÃO EM TEMPO REAL ====================
export function startRealtimeSync() {
  stopRealtimeSync();
  if (!state.user) return;

  state.unsubConfig = onSnapshot(
    configDocRef(),
    (snap) => {
      const data = snap.exists() ? snap.data() : {};
      state.caixaInicial = Number(data.caixaInicial || 0);
      state.budgets = data.budgets || {};
      state.adminEmails = Array.isArray(data.adminEmails) ? data.adminEmails.map(e => String(e).toLowerCase().trim()).filter(Boolean) : [];
      state.customCategories = (Array.isArray(data.customCategories) && data.customCategories.length > 0) ? data.customCategories : [...DEFAULT_CATEGORIES];
      state.walletNames = data.walletNames ? { ...DEFAULT_WALLET_NAMES, ...data.walletNames } : { ...DEFAULT_WALLET_NAMES };
      state.lockedMonths = Array.isArray(data.lockedMonths) ? data.lockedMonths : [];
      applyCategoriesAndWalletsUI();
      renderSettingsLists();
      updateSyncTimestamp();
      renderSummary();
      renderBudgets();
      renderTransactions();
      marcarRecebido('config');
    },
    (err) => {
      console.error('Erro ao ler configuração:', err);
      showToast('Erro ao sincronizar saldo base.', 'error');
      marcarRecebido('config');
    }
  );

  state.unsubTx = onSnapshot(
    txColRef(),
    (snapshot) => {
      const list = [];
      snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
      state.transactions = list;
      updateSyncTimestamp();
      populateMonthFilter();
      renderSummary();
      renderBudgets();
      renderCharts();
      renderTransactions();
      marcarRecebido('lancamentos');
    },
    (err) => {
      console.error('Erro ao ler lançamentos:', err);
      showToast('Erro ao sincronizar lançamentos.', 'error');
      marcarRecebido('lancamentos');
    }
  );

  state.unsubAudit = onSnapshot(
    auditColRef(),
    (snapshot) => {
      const logs = [];
      snapshot.forEach((d) => logs.push({ id: d.id, ...d.data() }));
      state.auditLogs = logs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      renderAuditLogs();
    },
    (err) => {
      console.warn('Erro ao ler auditoria:', err);
    }
  );
}

export function fetchState() {
  const icon = document.getElementById('syncIcon');
  if (icon) icon.classList.add('animate-spin');
  startRealtimeSync();
  setTimeout(() => {
    if (icon) icon.classList.remove('animate-spin');
    showToast('Dados sincronizados!');
  }, 600);
}

export function updateSyncTimestamp() {
  const el = document.getElementById('lastSyncText');
  if (!el) return;
  const now = new Date();
  el.textContent = `Atualizado às ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

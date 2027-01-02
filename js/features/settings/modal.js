import { DEFAULT_CATEGORIES, DEFAULT_WALLET_NAMES } from '../../config/constants.js';
import { state } from '../../state/state.js';
import { escapeHtml } from '../../utils/format.js';
import { renderLoginIds } from './login-ids.js';
import { unlockMonth } from './finance.js';
import { removeCustomCategory } from './categories-wallets.js';

// ==================== CONFIGURAÇÕES ====================
export function openSettingsModal() {
  document.getElementById('setCaixaVal').value = state.caixaInicial;
  document.getElementById('budgetTransporte').value = state.budgets?.['Transporte'] || '';
  document.getElementById('budgetAlimentacao').value = state.budgets?.['Alimentação'] || '';
  document.getElementById('budgetHospedagem').value = state.budgets?.['Hospedagem'] || '';
  document.getElementById('budgetMaterial').value = state.budgets?.['Material'] || '';
  document.getElementById('budgetOutros').value = state.budgets?.['Outros'] || '';
  document.getElementById('setAdminEmails').value = (state.adminEmails || []).join(', ');
  const wn = state.walletNames || DEFAULT_WALLET_NAMES;
  document.getElementById('walletNameBanco').value = wn['Conta Bancária'] || '';
  document.getElementById('walletNameDinheiro').value = wn['Dinheiro Físico'] || '';
  document.getElementById('walletNameReserva').value = wn['Reserva'] || '';
  renderSettingsLists();
  renderAuditLogs();
  renderLoginIds();
  document.getElementById('settingsModal').classList.remove('hidden');
  lucide.createIcons();
}

export function closeSettingsModal() {
  document.getElementById('settingsModal').classList.add('hidden');
}

export function renderSettingsLists() {
  const catList = document.getElementById('customCategoriesList');
  if (catList) {
    const cats = (state.customCategories && state.customCategories.length > 0) ? state.customCategories : DEFAULT_CATEGORIES;
    catList.innerHTML = cats.map(c => `
      <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium">
        ${escapeHtml(c)}
        <button type="button" data-name="${escapeHtml(c)}" onclick="removeCustomCategory(this.dataset.name)" class="text-slate-400 hover:text-red-600 ml-0.5">&times;</button>
      </span>
    `).join('');
  }

  const lockList = document.getElementById('lockedMonthsList');
  if (lockList) {
    const months = (state.lockedMonths || []).slice().sort((a, b) => b.localeCompare(a));
    lockList.innerHTML = months.length === 0
      ? `<span class="text-[11px] text-slate-400">Nenhum mês trancado.</span>`
      : months.map(m => `
        <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold">
          <i data-lucide="lock" class="w-3 h-3"></i> ${escapeHtml(m)}
          <button type="button" data-month="${escapeHtml(m)}" onclick="unlockMonth(this.dataset.month)" class="text-amber-700 hover:text-red-700 ml-0.5">&times;</button>
        </span>
      `).join('');
    lucide.createIcons();
  }
}

export function renderAuditLogs() {
  const container = document.getElementById('auditLogList');
  if (!container) return;
  if (!state.auditLogs || state.auditLogs.length === 0) {
    container.innerHTML = `<div class="text-slate-400 text-center py-3">Nenhuma ação registrada ainda.</div>`;
    return;
  }
  container.innerHTML = state.auditLogs.slice(0, 40).map(log => {
    const dt = log.createdAt ? new Date(log.createdAt) : null;
    const when = dt ? `${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '';
    return `
      <div class="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
        <div class="flex items-center justify-between font-semibold text-slate-700">
          <span>${escapeHtml(log.action)}</span>
          <span class="text-[10px] text-slate-400">${when}</span>
        </div>
        <div class="text-slate-500 mt-0.5">${escapeHtml(log.details)}</div>
        <div class="text-[10px] text-blue-700 mt-0.5">Por: ${escapeHtml(log.userName || log.userEmail)}</div>
      </div>
    `;
  }).join('');
}

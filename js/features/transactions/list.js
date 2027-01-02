import { state } from '../../state/state.js';
import { formatBRL, escapeHtml } from '../../utils/format.js';
import { isAdmin, isMonthLocked } from '../../utils/permissions.js';
import { openTxModal } from './form.js';
import { openDeleteModal } from './delete.js';

// ==================== LISTA DE LANÇAMENTOS ====================
export function renderTransactions() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  const filter = document.getElementById('typeFilter').value;
  const monthFilter = document.getElementById('monthFilter')?.value || 'all';
  const walletFilter = document.getElementById('walletFilter')?.value || 'all';
  const statusFilter = document.getElementById('statusFilter')?.value || 'all';
  const listEl = document.getElementById('txList');

  const filtered = state.transactions
    .filter(t => monthFilter === 'all' || (t.data && t.data.startsWith(monthFilter)))
    .filter(t => filter === 'all' || t.tipo === filter)
    .filter(t => walletFilter === 'all' || (t.wallet || 'Conta Bancária') === walletFilter)
    .filter(t => statusFilter === 'all' || (t.status || 'Pago') === statusFilter)
    .filter(t => !q || `${t.objetivo} ${t.categoria} ${t.respRegistro} ${t.respSolicitacao}`.toLowerCase().includes(q))
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  document.getElementById('txCountBadge').textContent = `${filtered.length} registro(s)`;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="bg-white rounded-2xl p-8 text-center text-slate-400 text-sm border border-slate-100">Nenhum lançamento encontrado.</div>`;
    return;
  }

  const canManage = isAdmin();

  listEl.innerHTML = filtered.map(t => {
    const isIn = t.tipo === 'Entrada';
    const isPending = (t.status || 'Pago') === 'Pendente';
    const walletKey = t.wallet || 'Conta Bancária';
    const walletLabel = (state.walletNames && state.walletNames[walletKey]) || walletKey;
    const locked = isMonthLocked(t.data);
    const dateParts = (t.data || '').split('-');
    const dateFmt = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : t.data;
    const safeUrl = t.comprovanteUrl && /^https?:\/\//i.test(t.comprovanteUrl) ? t.comprovanteUrl : '';

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border ${isPending ? 'border-amber-200 bg-amber-50/40' : 'border-slate-100'} flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isIn ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}">
          <i data-lucide="${isIn ? 'arrow-down-left' : 'arrow-up-right'}" class="w-5 h-5"></i>
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-bold text-sm text-slate-800 truncate flex items-center gap-1.5">
            <span>${escapeHtml(t.objetivo)}</span>
            ${isPending ? `<span class="px-1.5 py-0.5 text-[10px] bg-amber-100 text-amber-800 rounded font-bold uppercase">Pendente</span>` : ''}
            ${locked ? `<i data-lucide="lock" class="w-3 h-3 text-amber-600 shrink-0" title="Mês fechado"></i>` : ''}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>${dateFmt}</span>
            <span class="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">${escapeHtml(t.categoria)}</span>
            <span class="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded font-medium">${escapeHtml(walletLabel)}</span>
            <span>Por: ${escapeHtml(t.respRegistro)}</span>
            ${safeUrl ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded font-semibold"><i data-lucide="paperclip" class="w-3 h-3"></i> Comprovante</a>` : ''}
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-extrabold text-sm money-val ${isPending ? 'text-amber-700' : (isIn ? 'text-emerald-600' : 'text-rose-600')}">
            ${isIn ? '+' : '-'} ${formatBRL(t.valor)}
          </div>
          ${canManage && !locked ? `
          <div class="flex items-center justify-end gap-1 mt-1 no-print">
            <button data-id="${escapeHtml(t.id)}" onclick="openTxModal(this.dataset.id)" class="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"><i data-lucide="pencil" class="w-3.5 h-3.5"></i></button>
            <button data-id="${escapeHtml(t.id)}" data-desc="${escapeHtml(t.objetivo)}" onclick="openDeleteModal(this.dataset.id, this.dataset.desc)" class="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

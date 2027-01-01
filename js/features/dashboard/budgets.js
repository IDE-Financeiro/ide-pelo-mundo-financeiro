import { state } from '../../state/state.js';
import { formatBRL, escapeHtml } from '../../utils/format.js';

export function renderBudgets() {
  const section = document.getElementById('budgetSection');
  const container = document.getElementById('budgetBars');
  const periodLabel = document.getElementById('budgetPeriodLabel');
  if (!section || !container) return;

  const entries = Object.entries(state.budgets || {}).filter(([, limit]) => Number(limit) > 0);
  if (entries.length === 0) {
    section.classList.add('hidden');
    return;
  }

  const monthFilter = document.getElementById('monthFilter')?.value || 'all';
  if (periodLabel) {
    periodLabel.textContent = monthFilter === 'all' ? 'Todos os meses' : monthFilter;
  }

  const spent = {};
  state.transactions
    .filter(t => t.tipo === 'Saída' && (t.status || 'Pago') === 'Pago')
    .filter(t => monthFilter === 'all' || (t.data && t.data.startsWith(monthFilter)))
    .forEach(t => {
      const cat = t.categoria || 'Outros';
      spent[cat] = (spent[cat] || 0) + Number(t.valor || 0);
    });

  section.classList.remove('hidden');
  container.innerHTML = entries.map(([cat, limit]) => {
    const used = spent[cat] || 0;
    const pct = Math.min(100, Math.round((used / Number(limit)) * 100));
    const isOver = used > Number(limit);
    const isWarn = !isOver && pct >= 80;
    const barColor = isOver ? 'bg-rose-600' : (isWarn ? 'bg-amber-500' : 'bg-emerald-500');

    return `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-semibold text-slate-700">${escapeHtml(cat)}</span>
          <span class="${isOver ? 'text-rose-600 font-bold' : 'text-slate-500'}">${formatBRL(used)} / ${formatBRL(limit)} (${pct}%)</span>
        </div>
        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full ${barColor} rounded-full transition-all duration-300" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

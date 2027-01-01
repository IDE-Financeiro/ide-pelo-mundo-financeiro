import { state } from '../../state/state.js';
import { renderSummary } from './summary.js';
import { renderBudgets } from './budgets.js';
import { renderCharts } from './charts.js';
import { renderTransactions } from '../transactions/list.js';

export function populateMonthFilter() {
  const select = document.getElementById('monthFilter');
  if (!select) return;
  const currentVal = select.value || 'all';
  const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const monthsSet = new Set();

  state.transactions.forEach(t => {
    if (t.data && t.data.length >= 7) {
      monthsSet.add(t.data.slice(0, 7));
    }
  });

  const sortedMonths = Array.from(monthsSet).sort((a, b) => b.localeCompare(a));
  select.innerHTML = `<option value="all">Todos os meses</option>` + sortedMonths.map(ym => {
    const [y, m] = ym.split('-');
    const label = `${monthNames[Number(m) - 1] || m}/${y}`;
    return `<option value="${ym}">${label}</option>`;
  }).join('');

  select.value = (currentVal === 'all' || monthsSet.has(currentVal)) ? currentVal : 'all';
}

export function onMonthFilterChange() {
  renderSummary();
  renderBudgets();
  renderCharts();
  renderTransactions();
}

import { state } from '../../state/state.js';
import { formatBRL } from '../../utils/format.js';

export function renderSummary() {
  const monthFilter = document.getElementById('monthFilter')?.value || 'all';
  let totalInAll = 0;
  let totalOutAll = 0;
  let totalInFiltered = 0;
  let totalOutFiltered = 0;
  let pendingCount = 0;

  const wallets = {
    'Conta Bancária': 0,
    'Dinheiro Físico': 0,
    'Reserva': 0
  };

  state.transactions.forEach(t => {
    const val = Number(t.valor || 0);
    const status = t.status || 'Pago';
    const wallet = t.wallet || 'Conta Bancária';
    const matchesMonth = monthFilter === 'all' || (t.data && t.data.startsWith(monthFilter));

    if (status === 'Pendente') {
      if (matchesMonth) pendingCount++;
      return;
    }

    if (t.tipo === 'Entrada') {
      totalInAll += val;
      if (wallets[wallet] !== undefined) wallets[wallet] += val;
      if (matchesMonth) totalInFiltered += val;
    } else {
      totalOutAll += val;
      if (wallets[wallet] !== undefined) wallets[wallet] -= val;
      if (matchesMonth) totalOutFiltered += val;
    }
  });

  const saldoTotal = state.caixaInicial + totalInAll - totalOutAll;
  document.getElementById('baseCashVal').textContent = formatBRL(state.caixaInicial);
  document.getElementById('totalInVal').textContent = formatBRL(totalInFiltered);
  document.getElementById('totalOutVal').textContent = formatBRL(totalOutFiltered);
  document.getElementById('totalBalanceVal').textContent = formatBRL(saldoTotal);

  const wb = document.getElementById('walletBancoVal');
  const wd = document.getElementById('walletDinheiroVal');
  const wr = document.getElementById('walletReservaVal');
  if (wb) wb.textContent = formatBRL(state.caixaInicial + wallets['Conta Bancária']);
  if (wd) wd.textContent = formatBRL(wallets['Dinheiro Físico']);
  if (wr) wr.textContent = formatBRL(wallets['Reserva']);

  const pBar = document.getElementById('pendingSummaryBar');
  const pVal = document.getElementById('pendingSummaryVal');
  if (pBar && pVal) {
    if (pendingCount > 0) {
      pBar.classList.remove('hidden');
      pVal.textContent = `${pendingCount} pendente(s)`;
    } else {
      pBar.classList.add('hidden');
    }
  }
}

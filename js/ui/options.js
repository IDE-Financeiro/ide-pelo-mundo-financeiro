import { DEFAULT_CATEGORIES, DEFAULT_WALLET_NAMES } from '../config/constants.js';
import { state } from '../state/state.js';
import { escapeHtml } from '../utils/format.js';

export function applyCategoriesAndWalletsUI() {
  const cats = (state.customCategories && state.customCategories.length > 0) ? state.customCategories : DEFAULT_CATEGORIES;
  const txCat = document.getElementById('txCategoria');
  if (txCat) {
    const prev = txCat.value;
    txCat.innerHTML = cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    if (cats.includes(prev)) txCat.value = prev;
  }

  const wn = state.walletNames || DEFAULT_WALLET_NAMES;
  const lb = document.getElementById('walletBancoLabel');
  const ld = document.getElementById('walletDinheiroLabel');
  const lr = document.getElementById('walletReservaLabel');
  if (lb) lb.textContent = wn['Conta Bancária'] || 'Conta Bancária';
  if (ld) ld.textContent = wn['Dinheiro Físico'] || 'Dinheiro Físico';
  if (lr) lr.textContent = wn['Reserva'] || 'Reserva';

  const wFilter = document.getElementById('walletFilter');
  if (wFilter) {
    const prev = wFilter.value;
    wFilter.innerHTML = `
      <option value="all">Todas as contas</option>
      <option value="Conta Bancária">${escapeHtml(wn['Conta Bancária'] || 'Conta Bancária')}</option>
      <option value="Dinheiro Físico">${escapeHtml(wn['Dinheiro Físico'] || 'Dinheiro Físico')}</option>
      <option value="Reserva">${escapeHtml(wn['Reserva'] || 'Reserva')}</option>
    `;
    wFilter.value = prev || 'all';
  }

  const txWallet = document.getElementById('txWallet');
  if (txWallet) {
    const prev = txWallet.value;
    txWallet.innerHTML = `
      <option value="Conta Bancária">${escapeHtml(wn['Conta Bancária'] || 'Conta Bancária')}</option>
      <option value="Dinheiro Físico">${escapeHtml(wn['Dinheiro Físico'] || 'Dinheiro Físico')}</option>
      <option value="Reserva">${escapeHtml(wn['Reserva'] || 'Reserva')}</option>
    `;
    txWallet.value = prev || 'Conta Bancária';
  }
}

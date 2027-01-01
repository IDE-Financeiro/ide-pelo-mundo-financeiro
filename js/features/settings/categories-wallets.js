import { setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { DEFAULT_CATEGORIES } from '../../config/constants.js';
import { state } from '../../state/state.js';
import { isAdmin } from '../../utils/permissions.js';
import { showToast } from '../../ui/toast.js';
import { applyCategoriesAndWalletsUI } from '../../ui/options.js';
import { configDocRef } from '../../services/refs.js';
import { addAuditLog } from '../../services/audit.js';
import { renderTransactions } from '../transactions/list.js';
import { renderSettingsLists } from './modal.js';

export async function addCustomCategory() {
  if (!state.user || !isAdmin()) {
    showToast('Apenas Administradores podem alterar categorias.', 'error');
    return;
  }
  const input = document.getElementById('newCategoryInput');
  const name = input.value.trim();
  if (!name) return;
  const cats = [...(state.customCategories || DEFAULT_CATEGORIES)];
  if (cats.includes(name)) {
    showToast('Essa categoria já existe.', 'error');
    return;
  }
  cats.push(name);
  try {
    await setDoc(configDocRef(), { customCategories: cats, updatedAt: new Date().toISOString() }, { merge: true });
    state.customCategories = cats;
    input.value = '';
    applyCategoriesAndWalletsUI();
    renderSettingsLists();
    await addAuditLog('Categoria adicionada', name);
    showToast('Categoria adicionada!');
  } catch (err) {
    showToast(err.message || 'Erro ao adicionar categoria', 'error');
  }
}

export async function removeCustomCategory(name) {
  if (!state.user || !isAdmin()) {
    showToast('Apenas Administradores podem remover categorias.', 'error');
    return;
  }
  const cats = (state.customCategories || DEFAULT_CATEGORIES).filter(c => c !== name);
  if (cats.length === 0) {
    showToast('Mantenha pelo menos uma categoria.', 'error');
    return;
  }
  try {
    await setDoc(configDocRef(), { customCategories: cats, updatedAt: new Date().toISOString() }, { merge: true });
    state.customCategories = cats;
    applyCategoriesAndWalletsUI();
    renderSettingsLists();
    await addAuditLog('Categoria removida', name);
    showToast('Categoria removida!');
  } catch (err) {
    showToast(err.message || 'Erro ao remover categoria', 'error');
  }
}

export async function saveWalletNames() {
  if (!state.user || !isAdmin()) {
    showToast('Apenas Administradores podem renomear carteiras.', 'error');
    return;
  }
  const walletNames = {
    'Conta Bancária': document.getElementById('walletNameBanco').value.trim() || 'Conta Bancária',
    'Dinheiro Físico': document.getElementById('walletNameDinheiro').value.trim() || 'Dinheiro Físico',
    'Reserva': document.getElementById('walletNameReserva').value.trim() || 'Reserva'
  };
  try {
    await setDoc(configDocRef(), { walletNames, updatedAt: new Date().toISOString() }, { merge: true });
    state.walletNames = walletNames;
    applyCategoriesAndWalletsUI();
    renderTransactions();
    await addAuditLog('Carteiras renomeadas', `${walletNames['Conta Bancária']} / ${walletNames['Dinheiro Físico']} / ${walletNames['Reserva']}`);
    showToast('Nomes das contas salvos!');
  } catch (err) {
    showToast(err.message || 'Erro ao salvar nomes', 'error');
  }
}

import { setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { state } from '../../state/state.js';
import { formatBRL } from '../../utils/format.js';
import { isAdmin } from '../../utils/permissions.js';
import { showToast } from '../../ui/toast.js';
import { configDocRef } from '../../services/refs.js';
import { addAuditLog } from '../../services/audit.js';
import { renderSummary } from '../dashboard/summary.js';
import { renderBudgets } from '../dashboard/budgets.js';
import { renderTransactions } from '../transactions/list.js';
import { renderSettingsLists } from './modal.js';

export async function updateCaixaInicial() {
  if (!state.user) return;
  if (!isAdmin()) {
    showToast('Apenas Administradores podem alterar o caixa inicial.', 'error');
    return;
  }
  const val = Number(document.getElementById('setCaixaVal').value || 0);
  try {
    await setDoc(configDocRef(), { caixaInicial: val, updatedAt: new Date().toISOString() }, { merge: true });
    state.caixaInicial = val;
    await addAuditLog('Caixa inicial atualizado', `Novo saldo base: ${formatBRL(val)}`);
    renderSummary();
    showToast('Caixa inicial atualizado!');
  } catch (err) {
    showToast(err.message || 'Erro ao atualizar caixa base', 'error');
  }
}

export async function saveBudgets() {
  if (!state.user) return;
  if (!isAdmin()) {
    showToast('Apenas Administradores podem alterar metas de orçamento.', 'error');
    return;
  }
  const budgets = {
    'Transporte': Number(document.getElementById('budgetTransporte').value || 0),
    'Alimentação': Number(document.getElementById('budgetAlimentacao').value || 0),
    'Hospedagem': Number(document.getElementById('budgetHospedagem').value || 0),
    'Material': Number(document.getElementById('budgetMaterial').value || 0),
    'Outros': Number(document.getElementById('budgetOutros').value || 0)
  };
  try {
    await setDoc(configDocRef(), { budgets, updatedAt: new Date().toISOString() }, { merge: true });
    state.budgets = budgets;
    await addAuditLog('Metas atualizadas', 'Limites mensais de orçamento salvos');
    renderBudgets();
    showToast('Metas de orçamento salvas!');
  } catch (err) {
    showToast(err.message || 'Erro ao salvar metas', 'error');
  }
}

export async function toggleLockMonth() {
  if (!state.user || !isAdmin()) {
    showToast('Apenas Administradores podem fechar meses.', 'error');
    return;
  }
  const ym = document.getElementById('lockMonthInput').value;
  if (!ym) {
    showToast('Selecione um mês primeiro.', 'error');
    return;
  }
  let locked = [...(state.lockedMonths || [])];
  const wasLocked = locked.includes(ym);
  if (wasLocked) {
    locked = locked.filter(m => m !== ym);
  } else {
    locked.push(ym);
  }
  try {
    await setDoc(configDocRef(), { lockedMonths: locked, updatedAt: new Date().toISOString() }, { merge: true });
    state.lockedMonths = locked;
    renderSettingsLists();
    renderTransactions();
    await addAuditLog(wasLocked ? 'Mês reaberto' : 'Mês fechado', ym);
    showToast(wasLocked ? `Mês ${ym} reaberto!` : `Mês ${ym} trancado!`);
  } catch (err) {
    showToast(err.message || 'Erro ao atualizar fechamento', 'error');
  }
}

export async function unlockMonth(ym) {
  document.getElementById('lockMonthInput').value = ym;
  await toggleLockMonth();
}

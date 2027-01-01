import { deleteDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { state } from '../../state/state.js';
import { formatBRL } from '../../utils/format.js';
import { isAdmin, isMonthLocked } from '../../utils/permissions.js';
import { showToast } from '../../ui/toast.js';
import { txDocRef } from '../../services/refs.js';
import { addAuditLog } from '../../services/audit.js';

// ==================== EXCLUSÃO ====================
export function openDeleteModal(id, desc) {
  if (!isAdmin()) {
    showToast('Apenas Administradores podem excluir lançamentos.', 'error');
    return;
  }
  state.deletingId = id;
  document.getElementById('deleteDesc').textContent = `Remover "${desc}"?`;
  document.getElementById('deleteModal').classList.remove('hidden');
}

export function closeDeleteModal() {
  state.deletingId = null;
  document.getElementById('deleteModal').classList.add('hidden');
}

export async function confirmDelete() {
  if (!state.user || !state.deletingId) return;
  const btn = document.getElementById('confirmDelBtn');
  const targetTx = state.transactions.find(x => x.id === state.deletingId);
  if (targetTx && isMonthLocked(targetTx.data)) {
    showToast('Não é possível excluir: mês fechado.', 'error');
    closeDeleteModal();
    return;
  }
  btn.disabled = true;
  try {
    await deleteDoc(txDocRef(state.deletingId));
    await addAuditLog(
      'Lançamento excluído',
      targetTx ? `${targetTx.tipo} de ${formatBRL(targetTx.valor)} — ${targetTx.objetivo}` : `ID ${state.deletingId}`
    );
    closeDeleteModal();
    showToast('Lançamento excluído!');
  } catch (err) {
    showToast(err.message || 'Erro ao excluir', 'error');
  } finally {
    btn.disabled = false;
  }
}

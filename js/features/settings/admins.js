import { setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { state } from '../../state/state.js';
import { isAdmin } from '../../utils/permissions.js';
import { showToast } from '../../ui/toast.js';
import { configDocRef } from '../../services/refs.js';
import { addAuditLog } from '../../services/audit.js';
import { renderTransactions } from '../transactions/list.js';

export async function saveAdminEmails() {
  if (!state.user) return;
  if (!isAdmin()) {
    showToast('Apenas Administradores podem alterar permissões.', 'error');
    return;
  }
  const raw = document.getElementById('setAdminEmails').value || '';
  const adminEmails = raw.split(',').map(e => e.toLowerCase().trim()).filter(Boolean);
  try {
    await setDoc(configDocRef(), { adminEmails, updatedAt: new Date().toISOString() }, { merge: true });
    state.adminEmails = adminEmails;
    await addAuditLog('Permissões atualizadas', adminEmails.length ? `Admins: ${adminEmails.join(', ')}` : 'Todos com acesso total');
    renderTransactions();
    showToast('Permissões salvas!');
  } catch (err) {
    showToast(err.message || 'Erro ao salvar permissões', 'error');
  }
}

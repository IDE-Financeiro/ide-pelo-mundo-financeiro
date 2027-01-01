import { setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { state } from '../../state/state.js';
import { formatBRL } from '../../utils/format.js';
import { isAdmin, isMonthLocked } from '../../utils/permissions.js';
import { showToast } from '../../ui/toast.js';
import { txDocRef } from '../../services/refs.js';
import { addAuditLog, describeTxChanges } from '../../services/audit.js';

// ==================== MODAL NOVO / EDITAR LANÇAMENTO ====================
export function setTxType(type) {
  state.currentType = type;
  const bIn = document.getElementById('btnEntrada');
  const bOut = document.getElementById('btnSaida');
  if (type === 'Entrada') {
    bIn.className = 'py-2.5 text-sm font-bold rounded-lg bg-emerald-600 text-white shadow transition';
    bOut.className = 'py-2.5 text-sm font-bold rounded-lg text-slate-600 transition';
  } else {
    bOut.className = 'py-2.5 text-sm font-bold rounded-lg bg-rose-600 text-white shadow transition';
    bIn.className = 'py-2.5 text-sm font-bold rounded-lg text-slate-600 transition';
  }
}

export function openTxModal(editId = null) {
  document.getElementById('txForm').reset();
  if (editId) {
    if (!isAdmin()) {
      showToast('Apenas Administradores podem editar lançamentos.', 'error');
      return;
    }
    const t = state.transactions.find(x => x.id === editId);
    if (!t) return;
    document.getElementById('txModalTitle').textContent = 'Editar Lançamento';
    document.getElementById('txId').value = t.id;
    setTxType(t.tipo);
    document.getElementById('txData').value = t.data;
    document.getElementById('txValor').value = t.valor;
    document.getElementById('txObjetivo').value = t.objetivo;
    document.getElementById('txCategoria').value = t.categoria;
    document.getElementById('txWallet').value = t.wallet || 'Conta Bancária';
    document.getElementById('txStatus').value = t.status || 'Pago';
    document.getElementById('txRespReg').value = t.respRegistro;
    document.getElementById('txRespSol').value = t.respSolicitacao === 'Não se aplica' ? '' : t.respSolicitacao;
    document.getElementById('txComprovante').value = t.comprovanteUrl || '';
  } else {
    document.getElementById('txModalTitle').textContent = 'Novo Lançamento';
    document.getElementById('txId').value = '';
    setTxType('Entrada');
    document.getElementById('txData').value = new Date().toISOString().split('T')[0];
    document.getElementById('txWallet').value = 'Conta Bancária';
    document.getElementById('txStatus').value = 'Pago';
    document.getElementById('txRespReg').value = state.username || '';
    document.getElementById('txComprovante').value = '';
  }
  document.getElementById('txModal').classList.remove('hidden');
  lucide.createIcons();
}

export function closeTxModal() {
  document.getElementById('txModal').classList.add('hidden');
}

export function initTransactionForm() {
  document.getElementById('txForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.user) return;
    const btn = document.getElementById('saveTxBtn');
    const existingId = document.getElementById('txId').value;
    const txId = existingId || ('tx-' + Date.now());
    const txDate = document.getElementById('txData').value;
    const objetivo = document.getElementById('txObjetivo').value.trim();
    const valor = Number(document.getElementById('txValor').value);
    const status = document.getElementById('txStatus').value;
    const wallet = document.getElementById('txWallet').value;

    // Copia o estado anterior antes de salvar: o Firestore atualiza a lista local na hora
    const previousTx = existingId ? state.transactions.find(t => t.id === existingId) : null;

    // Confere também a data antiga: mudar a data não pode tirar um lançamento de um mês fechado
    if (isMonthLocked(txDate) || (previousTx && isMonthLocked(previousTx.data))) {
      showToast('Este mês está fechado e bloqueado para edições.', 'error');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Salvando...';

    try {
      const newTx = {
        data: document.getElementById('txData').value,
        tipo: state.currentType,
        valor,
        objetivo,
        categoria: document.getElementById('txCategoria').value,
        wallet,
        status,
        respRegistro: document.getElementById('txRespReg').value.trim(),
        respSolicitacao: document.getElementById('txRespSol').value.trim() || 'Não se aplica',
        comprovanteUrl: document.getElementById('txComprovante').value.trim(),
        updatedBy: state.user.uid,
        updatedAt: new Date().toISOString()
      };
      await setDoc(txDocRef(txId), newTx);
      const summary = `${newTx.tipo} de ${formatBRL(valor)} — ${objetivo} (${wallet}, ${status})`;
      await addAuditLog(
        existingId ? 'Lançamento editado' : 'Novo lançamento',
        previousTx
          ? `${previousTx.objetivo || objetivo} — ${describeTxChanges(previousTx, newTx) || 'salvo sem alterações'}`
          : summary
      );
      closeTxModal();
      showToast('Lançamento salvo no Firebase!');
    } catch (err) {
      showToast(err.message || 'Erro ao salvar lançamento.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Salvar Lançamento';
    }
  });
}

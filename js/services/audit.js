import { setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { state } from '../state/state.js';
import { formatBRL } from '../utils/format.js';
import { auditDocRef } from './refs.js';

export async function addAuditLog(action, details) {
  if (!state.user) return;
  const id = 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  try {
    await setDoc(auditDocRef(id), {
      action,
      details,
      userEmail: state.user.email || '',
      userName: state.username || '',
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Erro ao gravar log de auditoria:', err);
  }
}

// <tx-diff> Lista os campos alterados em uma edição: "Campo: antes → depois"
export function describeTxChanges(before, after) {
  const text = (v) => String(v || '').trim() || '(vazio)';
  const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v.split('-').reverse().join('/') : text(v));
  const fields = [
    ['data', 'Data', date],
    ['tipo', 'Tipo', text],
    ['valor', 'Valor', (v) => formatBRL(Number(v || 0))],
    ['objetivo', 'Objetivo', text],
    ['categoria', 'Categoria', text],
    ['wallet', 'Conta', (v) => text(v || 'Conta Bancária')],
    ['status', 'Status', (v) => text(v || 'Pago')],
    ['respRegistro', 'Resp. Registro', text],
    ['respSolicitacao', 'Resp. Solicitação', (v) => text(v || 'Não se aplica')],
    ['comprovanteUrl', 'Comprovante', text]
  ];
  return fields
    .map(([field, label, show]) => [label, show(before[field]), show(after[field])])
    .filter(([, a, b]) => a !== b)
    .map(([label, a, b]) => `${label}: ${a} → ${b}`)
    .join(' | ');
}
// </tx-diff>

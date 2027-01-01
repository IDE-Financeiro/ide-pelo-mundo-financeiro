import { state } from '../../state/state.js';
import { showToast } from '../../ui/toast.js';

// ==================== EXPORTAÇÃO CSV ====================
export function exportCSV() {
  const monthFilter = document.getElementById('monthFilter')?.value || 'all';
  const typeFilter = document.getElementById('typeFilter')?.value || 'all';
  const walletFilter = document.getElementById('walletFilter')?.value || 'all';
  const statusFilter = document.getElementById('statusFilter')?.value || 'all';
  const q = document.getElementById('searchInput').value.toLowerCase().trim();

  const filtered = state.transactions
    .filter(t => monthFilter === 'all' || (t.data && t.data.startsWith(monthFilter)))
    .filter(t => typeFilter === 'all' || t.tipo === typeFilter)
    .filter(t => walletFilter === 'all' || (t.wallet || 'Conta Bancária') === walletFilter)
    .filter(t => statusFilter === 'all' || (t.status || 'Pago') === statusFilter)
    .filter(t => !q || `${t.objetivo} ${t.categoria} ${t.respRegistro} ${t.respSolicitacao}`.toLowerCase().includes(q))
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  if (filtered.length === 0) {
    showToast('Nenhum lançamento para exportar.', 'error');
    return;
  }

  const header = ['Data', 'Tipo', 'Status', 'Conta/Carteira', 'Valor', 'Objetivo', 'Categoria', 'Resp. Registro', 'Resp. Solicitacao', 'Comprovante'];
  const rows = filtered.map(t => [
    t.data || '',
    t.tipo || '',
    t.status || 'Pago',
    t.wallet || 'Conta Bancária',
    String(Number(t.valor || 0)).replace('.', ','),
    `"${String(t.objetivo || '').replace(/"/g, '""')}"`,
    t.categoria || '',
    `"${String(t.respRegistro || '').replace(/"/g, '""')}"`,
    `"${String(t.respSolicitacao || '').replace(/"/g, '""')}"`,
    t.comprovanteUrl || ''
  ].join(';'));

  const csvContent = '\uFEFF' + [header.join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ide-financeiro-${monthFilter}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Relatório CSV baixado!');
}

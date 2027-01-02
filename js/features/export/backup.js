import { todayISO } from '../../utils/format.js';
import { state } from '../../state/state.js';
import { showToast } from '../../ui/toast.js';

export function downloadJsonBackup() {
  const backup = {
    app: 'IDE PELO MUNDO - Financeiro',
    exportedAt: new Date().toISOString(),
    config: {
      caixaInicial: state.caixaInicial,
      budgets: state.budgets,
      adminEmails: state.adminEmails,
      customCategories: state.customCategories,
      walletNames: state.walletNames,
      lockedMonths: state.lockedMonths
    },
    transactions: state.transactions,
    auditLogs: state.auditLogs
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ide-financeiro-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Backup JSON baixado!');
}

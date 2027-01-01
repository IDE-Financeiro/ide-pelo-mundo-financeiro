import { state } from '../../state/state.js';
import { showToast } from '../../ui/toast.js';
import { buildFinanceWorkbook } from './excel-builder.js';

// ==================== EXPORTAÇÃO EXCEL (MODELO CONTROLE FINANCEIRO) ====================
export const EXCELJS_URL = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';

export const EXCELJS_SRI = 'sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz';

export let excelJsPromise = null;

// A biblioteca (~1 MB) só é baixada na primeira exportação
export function loadExcelJS() {
  if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
  if (!excelJsPromise) {
    excelJsPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = EXCELJS_URL;
      s.integrity = EXCELJS_SRI;
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve(window.ExcelJS);
      s.onerror = () => {
        excelJsPromise = null;
        s.remove();
        reject(new Error('Não foi possível carregar o gerador de Excel. Verifique a internet.'));
      };
      document.head.appendChild(s);
    });
  }
  return excelJsPromise;
}

export async function exportExcel() {
  if (state.transactions.length === 0) {
    showToast('Nenhum lançamento para exportar.', 'error');
    return;
  }
  const btn = document.getElementById('exportExcelBtn');
  const month = document.getElementById('monthFilter')?.value || 'all';
  btn.disabled = true;
  try {
    const ExcelJS = await loadExcelJS();
    const wb = buildFinanceWorkbook(ExcelJS, {
      transactions: state.transactions,
      caixaInicial: state.caixaInicial,
      categories: state.customCategories,
      auditLogs: state.auditLogs,
      month
    });
    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Controle_Financeiro_IDE_${month === 'all' ? 'Completo' : month}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    showToast('Planilha Excel baixada!');
  } catch (err) {
    console.error('Erro ao gerar Excel:', err);
    showToast(err.message || 'Erro ao gerar a planilha.', 'error');
  } finally {
    btn.disabled = false;
  }
}

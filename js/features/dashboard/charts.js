import { state } from '../../state/state.js';

export let barChartInstance = null;

export let pieChartInstance = null;

// ==================== GRÁFICOS (CHART.JS) ====================
export function renderCharts() {
  const monthFilter = document.getElementById('monthFilter')?.value || 'all';
  let inSum = 0;
  let outSum = 0;
  const catTotals = {};

  state.transactions
    .filter(t => (t.status || 'Pago') === 'Pago')
    .filter(t => monthFilter === 'all' || (t.data && t.data.startsWith(monthFilter)))
    .forEach(t => {
      const val = Number(t.valor || 0);
      if (t.tipo === 'Entrada') {
        inSum += val;
      } else {
        outSum += val;
        const cat = t.categoria || 'Outros';
        catTotals[cat] = (catTotals[cat] || 0) + val;
      }
    });

  // Gráfico de Barras (Entradas vs. Saídas)
  const barCtx = document.getElementById('barChart');
  if (barCtx) {
    if (barChartInstance) barChartInstance.destroy();
    barChartInstance = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['Entradas', 'Saídas'],
        datasets: [{
          data: [inSum, outSum],
          backgroundColor: ['#10b981', '#f43f5e'],
          borderRadius: 10,
          maxBarThickness: 56
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Gráfico de Rosca (Saídas por Categoria)
  const pieCtx = document.getElementById('pieChart');
  const pieEmpty = document.getElementById('pieEmptyMsg');
  const labels = Object.keys(catTotals);
  const dataVals = Object.values(catTotals);

  if (pieCtx) {
    if (pieChartInstance) pieChartInstance.destroy();
    if (labels.length === 0) {
      pieCtx.classList.add('hidden');
      if (pieEmpty) pieEmpty.classList.remove('hidden');
    } else {
      pieCtx.classList.remove('hidden');
      if (pieEmpty) pieEmpty.classList.add('hidden');
      pieChartInstance = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: dataVals,
            backgroundColor: ['#1e3a8a', '#3b82f6', '#f43f5e', '#f59e0b', '#10b981', '#8b5cf6', '#64748b'],
            borderWidth: 2,
            borderColor: '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
          }
        }
      });
    }
  }
}

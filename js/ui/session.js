// Carregamento inicial e retorno ao mesmo lugar depois de atualizar a página
import { state } from '../state/state.js';
import { onMonthFilterChange } from '../features/dashboard/month-filter.js';
import { openSettingsModal } from '../features/settings/modal.js';

const CHAVE = 'ide:lugar';
const FILTROS = ['searchInput', 'monthFilter', 'typeFilter', 'walletFilter', 'statusFilter'];

// Evita gravar a tela ainda vazia por cima do que estava salvo
let pronto = false;

const painelConfig = () => document.querySelector('#settingsModal .overflow-y-auto');

export function showBoot() {
  document.documentElement.classList.add('booting');
}

export function hideBoot() {
  document.documentElement.classList.remove('booting');
}

export function clearPlace() {
  pronto = false;
  sessionStorage.removeItem(CHAVE);
}

function savePlace() {
  if (!state.user || !pronto) return;
  const configAberta = !document.getElementById('settingsModal').classList.contains('hidden');
  sessionStorage.setItem(CHAVE, JSON.stringify({
    rolagem: window.scrollY,
    filtros: Object.fromEntries(FILTROS.map((id) => [id, document.getElementById(id).value])),
    config: configAberta ? painelConfig().scrollTop : null
  }));
}

export function restorePlace() {
  if (pronto) return;
  pronto = true;
  const salvo = JSON.parse(sessionStorage.getItem(CHAVE) || 'null');
  if (!salvo) return;

  FILTROS.forEach((id) => {
    const campo = document.getElementById(id);
    const valor = salvo.filtros[id];
    // Um mês que não existe mais deixaria o seletor em branco
    if (campo.tagName !== 'SELECT' || [...campo.options].some((o) => o.value === valor)) campo.value = valor;
  });
  onMonthFilterChange();

  if (salvo.config !== null) {
    openSettingsModal();
    painelConfig().scrollTop = salvo.config;
  }
  window.scrollTo(0, salvo.rolagem);
}

export function initSession() {
  history.scrollRestoration = 'manual';
  window.addEventListener('pagehide', savePlace);
}

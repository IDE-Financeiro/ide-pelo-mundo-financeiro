// Comportamento de app instalado (PWA)
const MODAIS = [
  ['deleteModal', 'closeDeleteModal'],
  ['txModal', 'closeTxModal'],
  ['settingsModal', 'closeSettingsModal']
];

const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

// O "voltar" do sistema fecha o modal aberto em vez de sair do app
function initBackGuard() {
  if (!isInstalled()) return;
  let armed = false;
  const arm = () => {
    history.pushState({ app: true }, '');
    armed = true;
  };
  // O navegador só respeita a entrada no histórico criada depois de um toque
  window.addEventListener('pointerdown', () => { if (!armed) arm(); });
  window.addEventListener('popstate', () => {
    armed = false;
    const aberto = MODAIS.find(([id]) => !document.getElementById(id).classList.contains('hidden'));
    if (aberto) window[aberto[1]]();
    history.pushState({ app: true }, '');
  });
}

export function initAppMode() {
  initBackGuard();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service worker não registrado:', err));
  }
}

export function toggleDarkMode() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('ide:dark', isDark ? '1' : '0');
  syncDarkModeUI(isDark);
}

function syncDarkModeUI(isDark) {
  const btn = document.getElementById('darkModeBtn');
  if (btn) {
    btn.innerHTML = isDark
      ? '<i data-lucide="sun" class="w-3.5 h-3.5"></i> Modo Claro'
      : '<i data-lucide="moon" class="w-3.5 h-3.5"></i> Modo Escuro';
  }
  lucide.createIcons();
}

export function togglePrivacyMode() {
  const isPrivate = document.body.classList.toggle('privacy-mode');
  localStorage.setItem('ide:privacy', isPrivate ? '1' : '0');
  syncPrivacyUI(isPrivate);
}

function syncPrivacyUI(isPrivate) {
  const icon = document.getElementById('privacyIcon');
  if (icon) icon.setAttribute('data-lucide', isPrivate ? 'eye-off' : 'eye');
  const btn = document.getElementById('privacyModeBtn');
  if (btn) {
    btn.innerHTML = isPrivate
      ? '<i data-lucide="eye" class="w-3.5 h-3.5"></i> Mostrar Valores'
      : '<i data-lucide="eye-off" class="w-3.5 h-3.5"></i> Ocultar Valores';
  }
  lucide.createIcons();
}

// Ajusta ícones e botões ao que foi salvo (as classes já foram aplicadas no index.html)
export function initPreferences() {
  syncDarkModeUI(document.body.classList.contains('dark-mode'));
  syncPrivacyUI(document.body.classList.contains('privacy-mode'));
}

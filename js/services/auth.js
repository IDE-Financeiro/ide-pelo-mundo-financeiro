import { signInWithEmailAndPassword, setPersistence, indexedDBLocalPersistence, browserSessionPersistence, onAuthStateChanged, signOut, updatePassword } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { auth } from '../config/firebase.js';
import { MATRICULA_DOMAIN, MATRICULA_NAMES } from '../config/constants.js';
import { state } from '../state/state.js';
import { showToast } from '../ui/toast.js';
import { stopRealtimeSync, startRealtimeSync } from './sync.js';
import { addAuditLog } from './audit.js';
import { emailDoId, garantirId } from './login-ids.js';
import { salvarCredenciais, lerCredenciais, apagarCredenciais } from './credentials.js';
import { showBoot, hideBoot, clearPlace } from '../ui/session.js';

// ==================== LOGIN / AUTENTICAÇÃO ====================
function mostrarSenha(visivel) {
  document.getElementById('appPassInput').type = visivel ? 'text' : 'password';
  const olho = document.getElementById('togglePassBtn');
  olho.setAttribute('aria-label', visivel ? 'Ocultar senha' : 'Mostrar senha');
  olho.setAttribute('aria-pressed', String(visivel));
  olho.innerHTML = `<i data-lucide="${visivel ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
  window.lucide?.createIcons();
}

export function initLoginForm() {
  document.getElementById('togglePassBtn').addEventListener('click', () => {
    mostrarSenha(document.getElementById('appPassInput').type === 'password');
  });

  const manter = document.getElementById('rememberInput');
  manter.checked = localStorage.getItem('ide:manter') !== '0';
  manter.addEventListener('change', () => { if (!manter.checked) apagarCredenciais(); });

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const rawUser = document.getElementById('usernameInput').value.trim();
    const password = document.getElementById('appPassInput').value;
    const errEl = document.getElementById('loginError');
    const btn = document.getElementById('loginBtn');

    errEl.classList.add('hidden');

    // Converte automaticamente a matrícula (ex: 202603) para 202603@idepelomundo.local
    const emailToAuth = rawUser.includes('@')
      ? rawUser.toLowerCase()
      : `${rawUser}${MATRICULA_DOMAIN}`.toLowerCase();

    btn.disabled = true;
    btn.innerHTML = '<span class="boot-spinner"></span><span>Entrando...</span>';
    mostrarSenha(false);

    try {
      // Um ID gerado aponta para o e-mail real; sem ID, vale a matrícula
      const emailDoLogin = (/^\d{1,6}$/.test(rawUser) && await emailDoId(rawUser)) || emailToAuth;
      // Marcado: continua logado até tocar em "Sair". Desmarcado: encerra ao fechar a aba ou o app
      localStorage.setItem('ide:manter', manter.checked ? '1' : '0');
      await setPersistence(auth, manter.checked ? indexedDBLocalPersistence : browserSessionPersistence);
      await signInWithEmailAndPassword(auth, emailDoLogin, password);
      if (manter.checked) await salvarCredenciais(rawUser, password);
      else apagarCredenciais();
    } catch (err) {
      errEl.textContent = 'ID ou senha inválidos. Verifique seus dados e tente novamente.';
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '<span>Entrar</span><i data-lucide="arrow-right" class="w-4 h-4"></i>';
      lucide.createIcons();
    }
  });
}

// Devolve o ID e a senha lembrados aos campos; ao sair sem nada salvo, limpa o formulário
async function preencherLogin(saiu) {
  const salvo = await lerCredenciais();
  if (!salvo && !saiu) return;
  document.getElementById('usernameInput').value = salvo?.usuario || '';
  document.getElementById('appPassInput').value = salvo?.senha || '';
}

export function initAuthObserver() {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      state.user = user;
      const emailLower = (user.email || '').toLowerCase();
      const matricula = emailLower.endsWith(MATRICULA_DOMAIN)
        ? emailLower.replace(MATRICULA_DOMAIN, '')
        : '';
      // Exibe apenas o nome da pessoa vinculada à matrícula/e-mail
      const displayLabel = user.displayName || MATRICULA_NAMES[matricula] || (user.email ? user.email.split('@')[0] : 'Usuário');
      state.username = displayLabel;
      const badge = document.getElementById('loggedUserBadge');
      if (badge) badge.textContent = state.username;

      document.getElementById('loginScreen').classList.add('hidden');
      document.getElementById('appScreen').classList.remove('hidden');
      showBoot();
      startRealtimeSync();
      garantirId(user.email, displayLabel).catch((err) => console.warn('ID de acesso não gerado:', err));
    } else {
      stopRealtimeSync();
      preencherLogin(Boolean(state.user));
      state.user = null;
      state.username = '';
      document.getElementById('appScreen').classList.add('hidden');
      document.getElementById('loginScreen').classList.remove('hidden');
      clearPlace();
      hideBoot();
    }
  });
}

export async function logout() {
  try {
    await signOut(auth);
  } catch (err) {
    showToast('Erro ao sair', 'error');
  }
}

export async function changeMyPassword() {
  if (!auth.currentUser) return;
  const newPass = document.getElementById('newPassInput').value;
  if (!newPass || newPass.length < 6) {
    showToast('A senha deve ter pelo menos 6 caracteres.', 'error');
    return;
  }
  try {
    await updatePassword(auth.currentUser, newPass);
    const salvo = await lerCredenciais();
    if (salvo) await salvarCredenciais(salvo.usuario, newPass);
    document.getElementById('newPassInput').value = '';
    await addAuditLog('Senha alterada', 'O usuário atualizou a própria senha');
    showToast('Senha atualizada com sucesso!');
  } catch (err) {
    if (err.code === 'auth/requires-recent-login') {
      showToast('Por segurança, saia e entre novamente antes de trocar a senha.', 'error');
    } else {
      showToast(err.message || 'Erro ao alterar senha.', 'error');
    }
  }
}

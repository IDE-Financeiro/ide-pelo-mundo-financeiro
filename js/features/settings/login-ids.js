// Painel "IDs de Acesso" nas Configurações (só para o responsável pelos cadastros)
import { state } from '../../state/state.js';
import { MATRICULA_DOMAIN } from '../../config/constants.js';
import { isGestorIds } from '../../utils/permissions.js';
import { escapeHtml } from '../../utils/format.js';
import { showToast } from '../../ui/toast.js';
import { garantirId, listarIds, sortearId, emailDoId } from '../../services/login-ids.js';
import { criarConta } from '../../services/accounts.js';
import { addAuditLog } from '../../services/audit.js';

const el = (id) => document.getElementById(id);

export async function renderLoginIds() {
  el('loginIdsSection').classList.toggle('hidden', !isGestorIds());
  if (!isGestorIds()) return;
  const lista = el('loginIdsList');
  lista.innerHTML = '<div class="text-slate-400 text-center py-3">Carregando...</div>';

  try {
    // Gera para os e-mails que o app já conhece (administradores e quem aparece na auditoria)
    const conhecidos = new Map(state.adminEmails.map((e) => [e, '']));
    state.auditLogs.forEach((l) => l.userEmail && conhecidos.set(l.userEmail.toLowerCase(), l.userName || ''));
    const comId = new Set((await listarIds()).map((u) => u.email));
    for (const [email, nome] of conhecidos) {
      if (!comId.has(email)) await garantirId(email, nome);
    }

    const usuarios = (await listarIds()).sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));

    lista.innerHTML = usuarios.map((u) => {
      const nome = u.name || u.email.split('@')[0];
      return `
      <div class="p-2.5 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-2">
        <div class="flex-1 min-w-0">
          <div class="font-semibold text-slate-700 truncate">${escapeHtml(nome)}</div>
          <div class="text-[10px] text-slate-400 truncate">${escapeHtml(u.email.endsWith(MATRICULA_DOMAIN) ? 'Sem e-mail' : u.email)}</div>
        </div>
        <span class="font-mono text-sm font-bold text-blue-700">${escapeHtml(u.id)}</span>
        <button type="button" data-id="${escapeHtml(u.id)}" onclick="copyLoginId(this.dataset.id)" title="Copiar só o ID" class="p-2 text-slate-400 hover:text-blue-600 rounded-lg">
          <i data-lucide="copy" class="w-4 h-4"></i>
        </button>
        <button type="button" data-id="${escapeHtml(u.id)}" data-name="${escapeHtml(nome)}" onclick="copyLoginMessage(this.dataset.id, this.dataset.name)" title="Copiar mensagem para enviar" class="p-2 text-slate-400 hover:text-blue-600 rounded-lg">
          <i data-lucide="send" class="w-4 h-4"></i>
        </button>
      </div>`;
    }).join('');
    lucide.createIcons();
  } catch (err) {
    console.warn('Erro ao carregar IDs:', err);
    lista.innerHTML = '<div class="text-red-600 text-center py-3">Não foi possível carregar os IDs. Confira as regras do Firestore.</div>';
  }
}

async function copiar(texto, aviso) {
  try {
    await navigator.clipboard.writeText(texto);
    showToast(aviso);
  } catch (err) {
    showToast('Não foi possível copiar.', 'error');
  }
}

export function copyLoginId(id) {
  return copiar(id, `ID ${id} copiado!`);
}

export function copyLoginMessage(id, nome) {
  const link = location.origin + location.pathname;
  return copiar(`Olá, ${nome}! Seu ID de acesso ao IDE PELO MUNDO - Financeiro é ${id}.\nEntre com ele e a sua senha: ${link}`, 'Mensagem copiada!');
}

// Sem e-mail, a conta usa o próprio ID como matrícula
async function emailSemUso() {
  let id = sortearId();
  while (await emailDoId(id)) id = sortearId();
  return `${id}${MATRICULA_DOMAIN}`;
}

export async function createLoginId() {
  if (!isGestorIds()) return;
  const nome = el('newPersonName').value.trim();
  const campoEmail = el('newPersonEmail');
  const informado = campoEmail.value.toLowerCase().trim();
  const senha = el('newPersonPass').value;

  if (!nome) return showToast('Informe o nome da pessoa.', 'error');
  if (informado && !campoEmail.checkValidity()) return showToast('E-mail inválido.', 'error');
  if (senha ? senha.length < 6 : !informado) return showToast('Defina uma senha com pelo menos 6 caracteres.', 'error');

  const botao = el('newPersonBtn');
  botao.disabled = true;
  try {
    const email = informado || await emailSemUso();
    let jaTinhaConta = !senha;
    if (senha) {
      try {
        await criarConta(email, senha, nome);
      } catch (err) {
        if (err.code !== 'auth/email-already-in-use') throw err;
        jaTinhaConta = true;
      }
    }
    const id = await garantirId(email, nome);
    ['newPersonName', 'newPersonEmail', 'newPersonPass'].forEach((campo) => { el(campo).value = ''; });
    await addAuditLog('ID de acesso gerado', `${nome}: ${id}`);
    await renderLoginIds();
    showToast(jaTinhaConta ? `ID ${id} gerado. A senha da conta não mudou.` : `${nome} cadastrado com o ID ${id}`);
  } catch (err) {
    console.warn('Erro ao cadastrar:', err);
    showToast('Não foi possível cadastrar.', 'error');
  } finally {
    botao.disabled = false;
  }
}

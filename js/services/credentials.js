// Lembra o ID e a senha neste aparelho quando "Manter-me conectado" está marcado.
// A senha é cifrada com uma chave que não pode ser exportada (guardada no IndexedDB),
// para não ficar em texto puro. Quem usa o aparelho ainda consegue entrar com ela.
const CHAVE = 'ide:credenciais';

function banco(modo, acao) {
  return new Promise((resolve, reject) => {
    const abertura = indexedDB.open('ide-credenciais', 1);
    abertura.onupgradeneeded = () => abertura.result.createObjectStore('chaves');
    abertura.onerror = () => reject(abertura.error);
    abertura.onsuccess = () => {
      const pedido = acao(abertura.result.transaction('chaves', modo).objectStore('chaves'));
      pedido.onsuccess = () => resolve(pedido.result);
      pedido.onerror = () => reject(pedido.error);
    };
  });
}

async function obterChave() {
  let chave = await banco('readonly', (s) => s.get('senha'));
  if (!chave) {
    chave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await banco('readwrite', (s) => s.put(chave, 'senha'));
  }
  return chave;
}

const paraTexto = (dados) => btoa(String.fromCharCode(...new Uint8Array(dados)));
const paraBytes = (texto) => Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));

export async function salvarCredenciais(usuario, senha) {
  try {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cifrada = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await obterChave(), new TextEncoder().encode(senha));
    localStorage.setItem(CHAVE, JSON.stringify({ usuario, iv: paraTexto(iv), senha: paraTexto(cifrada) }));
  } catch (err) {
    console.warn('Não foi possível lembrar as credenciais:', err);
  }
}

export async function lerCredenciais() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (!salvo) return null;
    const senha = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: paraBytes(salvo.iv) }, await obterChave(), paraBytes(salvo.senha));
    return { usuario: salvo.usuario, senha: new TextDecoder().decode(senha) };
  } catch (err) {
    console.warn('Não foi possível ler as credenciais:', err);
    return null;
  }
}

export function apagarCredenciais() {
  localStorage.removeItem(CHAVE);
}

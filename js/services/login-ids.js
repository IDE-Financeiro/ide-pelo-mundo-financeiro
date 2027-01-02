// ID de acesso (até 6 dígitos) que aponta para o e-mail da conta. A senha continua sendo a do Firebase Auth.
import { doc, collection, getDoc, getDocs, query, where, runTransaction } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { appId, db } from '../config/firebase.js';
import { MATRICULA_DOMAIN, MATRICULA_NAMES } from '../config/constants.js';

// Fica fora de public/data para ter regras próprias (ver firestore-login-ids.rules)
const idsRef = () => collection(db, 'artifacts', appId, 'loginIds');
const idRef = (id) => doc(db, 'artifacts', appId, 'loginIds', id);

// IDs começados em "20" ficam reservados para as matrículas (2026xx, 2027xx...)
export function sortearId() {
  let id;
  do {
    id = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  } while (id.startsWith('20'));
  return id;
}

// Usado na tela de login, antes de autenticar
export async function emailDoId(id) {
  try {
    const snap = await getDoc(idRef(id));
    return snap.exists() ? snap.data().email : null;
  } catch (err) {
    console.warn('Não foi possível consultar o ID:', err);
    return null;
  }
}

// Devolve o ID do e-mail, criando um se ainda não existir
export async function garantirId(email, nome = '') {
  const alvo = email.toLowerCase().trim();
  const existentes = await getDocs(query(idsRef(), where('email', '==', alvo)));
  if (!existentes.empty) return existentes.docs[0].id;

  const matricula = alvo.endsWith(MATRICULA_DOMAIN) ? alvo.replace(MATRICULA_DOMAIN, '') : '';
  const fixo = /^\d{1,6}$/.test(matricula) ? matricula : null;

  for (let tentativa = 0; tentativa < 10; tentativa++) {
    const id = fixo || sortearId();
    const criado = await runTransaction(db, async (tx) => {
      if ((await tx.get(idRef(id))).exists()) return false;
      tx.set(idRef(id), { email: alvo, name: nome || MATRICULA_NAMES[matricula] || '', createdAt: new Date().toISOString() });
      return true;
    });
    if (criado || fixo) return id;
  }
  throw new Error('Não foi possível gerar um ID. Tente novamente.');
}

export async function listarIds() {
  const snap = await getDocs(idsRef());
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

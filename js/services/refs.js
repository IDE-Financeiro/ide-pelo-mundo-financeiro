import { doc, collection } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { appId, db } from '../config/firebase.js';

// Caminhos padronizados do Firestore
export const configDocRef = () => doc(db, 'artifacts', appId, 'public', 'data', 'config', 'geral');

export const txColRef = () => collection(db, 'artifacts', appId, 'public', 'data', 'lancamentos');

export const txDocRef = (id) => doc(db, 'artifacts', appId, 'public', 'data', 'lancamentos', id);

export const auditColRef = () => collection(db, 'artifacts', appId, 'public', 'data', 'auditoria');

export const auditDocRef = (id) => doc(db, 'artifacts', appId, 'public', 'data', 'auditoria', id);

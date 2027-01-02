// Cria contas de outras pessoas sem derrubar a sessão de quem está cadastrando
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { initializeAuth, inMemoryPersistence, createUserWithEmailAndPassword, updateProfile, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { firebaseConfig } from '../config/firebase.js';

let authCadastro = null;

export async function criarConta(email, senha, nome) {
  authCadastro ||= initializeAuth(initializeApp(firebaseConfig, 'cadastro'), { persistence: inMemoryPersistence });
  const { user } = await createUserWithEmailAndPassword(authCadastro, email, senha);
  await updateProfile(user, { displayName: nome });
  await signOut(authCadastro);
}

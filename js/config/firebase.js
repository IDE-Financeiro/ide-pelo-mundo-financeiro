import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ==================== CONFIGURAÇÃO DO FIREBASE ====================
export const defaultFirebaseConfig = {
  apiKey: "AIzaSyAYoLOA1S0DK7TFw--14P_5j1I2HagBglk",
  authDomain: "ide-pelo-mundo-financeiro.firebaseapp.com",
  projectId: "ide-pelo-mundo-financeiro",
  storageBucket: "ide-pelo-mundo-financeiro.firebasestorage.app",
  messagingSenderId: "921541550584",
  appId: "1:921541550584:web:cd4e43071a20c46d27b60d"
};

export const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : defaultFirebaseConfig;

export const appId = typeof __app_id !== 'undefined' ? __app_id : 'ide-pelo-mundo';

export const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

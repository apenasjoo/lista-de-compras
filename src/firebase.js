import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBTqksShI1w0QOPNZE6pSI-V7_hO0MQBHA",
  authDomain: "lista-de-compras-40b0e.firebaseapp.com",
  projectId: "lista-de-compras-40b0e",
  storageBucket: "lista-de-compras-40b0e.firebasestorage.app",
  messagingSenderId: "677124008537",
  appId: "1:677124008537:web:7a558b0d0d7d6fcf5e9f48",
  measurementId: "G-483YMPZTBY"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Entra automaticamente com uma identidade anônima (sem senha)
export function entrarAnonimo() {
  return new Promise((resolve, reject) => {
    const parar = onAuthStateChanged(auth, (user) => {
      if (user) {
        parar();
        resolve(user);
      } else {
        signInAnonymously(auth).catch(reject);
      }
    });
  });
}
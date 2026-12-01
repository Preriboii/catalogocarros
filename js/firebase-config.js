import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDAsqJOeisQwRcqZoFshO9OCuBxC327ihc",
  authDomain: "proyectodmf-807f9.firebaseapp.com",
  projectId: "proyectodmf-807f9",
  storageBucket: "proyectodmf-807f9.firebasestorage.app",
  messagingSenderId: "133140026477",
  appId: "1:133140026477:web:7ebe27493e603102c31b64",
  measurementId: "G-GRH8M3C3RD"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

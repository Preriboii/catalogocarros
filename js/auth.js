import { auth } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const authSection = document.getElementById("auth-section");
const appSection = document.getElementById("app-section");
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
const authForm = document.getElementById("auth-form");
const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");
const userEmailSpan = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");

let mode = "login"; // "login" | "register"

function setMode(newMode) {
  mode = newMode;
  authMessage.textContent = "";
  if (mode === "login") {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    authTitle.textContent = "Bienvenido al Catálogo";
    authSubtitle.textContent = "Inicia sesión para gestionar tus vehículos.";
    authSubmit.textContent = "Entrar";
  } else {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    authTitle.textContent = "Crear cuenta";
    authSubtitle.textContent = "Regístrate con tu correo y contraseña.";
    authSubmit.textContent = "Registrarme";
  }
}

tabLogin.addEventListener("click", () => setMode("login"));
tabRegister.addEventListener("click", () => setMode("register"));

function mapAuthError(code) {
  switch (code) {
    case "auth/invalid-email":
      return "El formato del correo electrónico no es válido.";
    case "auth/user-not-found":
    case "auth/invalid-credential":
      return "Correo o contraseña incorrectos.";
    case "auth/wrong-password":
      return "Contraseña incorrecta.";
    case "auth/email-already-in-use":
      return "Ese correo ya está registrado.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    default:
      return "No se pudo completar la autenticación. Intenta de nuevo.";
  }
}

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authMessage.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || password.length < 6) {
    authMessage.textContent = "Ingresa un correo válido y una contraseña de mínimo 6 caracteres.";
    return;
  }

  authSubmit.disabled = true;
  try {
    if (mode === "register") {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    authForm.reset();
  } catch (err) {
    authMessage.textContent = mapAuthError(err.code);
  } finally {
    authSubmit.disabled = false;
  }
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, (user) => {
  if (user) {
    authSection.classList.add("hidden");
    appSection.classList.remove("hidden");
    userEmailSpan.textContent = user.email || "Usuario autenticado";
  } else {
    appSection.classList.add("hidden");
    authSection.classList.remove("hidden");
  }
});

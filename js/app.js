import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const carForm = document.getElementById("car-form");
const carFormTitle = document.getElementById("car-form-title");
const carIdInput = document.getElementById("car-id");
const marcaInput = document.getElementById("marca");
const modeloInput = document.getElementById("modelo");
const anioInput = document.getElementById("anio");
const transmisionInput = document.getElementById("transmision");
const notasInput = document.getElementById("notas");
const carSubmitBtn = document.getElementById("car-submit");
const carCancelBtn = document.getElementById("car-cancel");
const carsList = document.getElementById("cars-list");
const appMessage = document.getElementById("app-message");

let currentUser = null;
let unsubscribeCars = null;

function resetForm() {
  carForm.reset();
  carIdInput.value = "";
  carFormTitle.textContent = "Agregar vehículo";
  carSubmitBtn.textContent = "Guardar carro";
  carCancelBtn.classList.add("hidden");
}

carCancelBtn.addEventListener("click", resetForm);

function renderCars(docs) {
  carsList.textContent = "";

  if (docs.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "Aún no tienes carros registrados en tu catálogo.";
    carsList.appendChild(empty);
    return;
  }

  docs.forEach((docSnap) => {
    const data = docSnap.data();

    const card = document.createElement("article");
    card.className = "car-item";

    const title = document.createElement("h3");
    title.textContent = `${data.marca} ${data.modelo} (${data.anio})`;

    const meta = document.createElement("p");
    meta.className = "car-meta";
    meta.textContent = `Transmisión: ${data.transmision}`;

    const notes = document.createElement("p");
    notes.textContent = data.notas || "Sin notas adicionales";

    const actions = document.createElement("div");
    actions.className = "car-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn secondary btn-sm";
    editBtn.textContent = "Editar";
    editBtn.addEventListener("click", () => {
      carIdInput.value = docSnap.id;
      marcaInput.value = data.marca || "";
      modeloInput.value = data.modelo || "";
      anioInput.value = data.anio || "";
      transmisionInput.value = data.transmision || "Manual";
      notasInput.value = data.notas || "";
      carFormTitle.textContent = "Editar vehículo";
      carSubmitBtn.textContent = "Actualizar carro";
      carCancelBtn.classList.remove("hidden");
      appMessage.textContent = "";
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn danger btn-sm";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", async () => {
      if (!currentUser) return;
      try {
        await deleteDoc(doc(db, "carros", docSnap.id));
        appMessage.textContent = "Vehículo eliminado.";
      } catch {
        appMessage.textContent = "Error al eliminar el vehículo.";
      }
    });

    actions.append(editBtn, deleteBtn);
    card.append(title, meta, notes, actions);
    carsList.appendChild(card);
  });
}

carForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!currentUser) {
    appMessage.textContent = "Debes iniciar sesión para guardar carros.";
    return;
  }

  const marca = marcaInput.value.trim();
  const modelo = modeloInput.value.trim();
  const anio = Number(anioInput.value);
  const transmision = transmisionInput.value;
  const notas = notasInput.value.trim();
  const editingId = carIdInput.value;

  if (!marca || !modelo || Number.isNaN(anio) || anio < 1900 || anio > 2030) {
    appMessage.textContent = "Revisa los campos: marca, modelo y año válido (1900-2030) son obligatorios.";
    return;
  }

  carSubmitBtn.disabled = true;
  try {
    if (editingId) {
      await updateDoc(doc(db, "carros", editingId), {
        marca,
        modelo,
        anio,
        transmision,
        notas,
        updatedAt: serverTimestamp()
      });
      appMessage.textContent = "Vehículo actualizado.";
    } else {
      await addDoc(collection(db, "carros"), {
        uid: currentUser.uid,
        marca,
        modelo,
        anio,
        transmision,
        notas,
        createdAt: serverTimestamp()
      });
      appMessage.textContent = "Vehículo agregado al catálogo.";
    }
    resetForm();
  } catch {
    appMessage.textContent = "Ocurrió un error al guardar en Firestore.";
  } finally {
    carSubmitBtn.disabled = false;
  }
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (unsubscribeCars) {
    unsubscribeCars();
    unsubscribeCars = null;
  }

  if (user) {
    const q = query(collection(db, "carros"), where("uid", "==", user.uid));
    unsubscribeCars = onSnapshot(q, (snapshot) => {
      renderCars(snapshot.docs);
    }, () => {
      appMessage.textContent = "No se pudieron cargar los vehículos (revisa reglas de Firestore).";
    });
  } else {
    carsList.textContent = "";
    resetForm();
  }
});

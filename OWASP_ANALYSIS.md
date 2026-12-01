# Análisis de Seguridad — OWASP Top 10 (Catálogo de Carros)

## 1. Broken Access Control (Control de Acceso Roto)
- **Riesgo:** Un usuario autenticado podría intentar leer, modificar o borrar registros de otros usuarios en Firestore.
- **Mitigación:**
  - En el cliente (`js/app.js`), cada consulta filtra con `where("uid", "==", user.uid)` y cada documento nuevo exige `uid: currentUser.uid`.
  - A nivel servidor (`firestore.rules`), `allow read`, `update` y `delete` exigen `request.auth != null && resource.data.uid == request.auth.uid`, impidiendo accesos cruzados incluso si alguien manipula el frontend.

## 2. Injection / Cross-Site Scripting (XSS)
- **Riesgo:** Si un usuario escribe etiquetas HTML o scripts en campos como `marca`, `modelo` o `notas`, podrían ejecutarse en el navegador.
- **Mitigación:**
  - Todo renderizado dinámico en `js/app.js` y `js/auth.js` usa `textContent` y `createElement` en lugar de `innerHTML`, neutralizando cualquier payload HTML/JS.
  - Se aplican límites de longitud (`maxlength` en inputs y validación de tamaño en `firestore.rules`).

## 3. Cryptographic Failures (Fallas Criptográficas)
- **Riesgo:** Exposición de credenciales o tráfico sin cifrar.
- **Mitigación:**
  - Firebase Authentication gestiona el hash seguro de contraseñas y las sesiones mediante HTTPS/TLS.
  - Nota: En una app frontend web, la `apiKey` de Firebase identifica el proyecto público; la verdadera protección de datos recae en Firebase Auth y en las Reglas de Seguridad de Firestore.

## 4. Identification and Authentication Failures
- **Riesgo:** Acceso a la vista principal sin sesión válida o mensajes de error ambiguos/expuestos.
- **Mitigación:**
  - `onAuthStateChanged` controla dinámicamente la visibilidad de `#auth-section` y `#app-section` y cancela listeners de Firestore al cerrar sesión.
  - Se valida contraseña mínima de 6 caracteres y se traducen errores de Firebase Auth a mensajes controlados en español.

## 5. Insecure Design / Data Validation
- **Riesgo:** Inserción de datos corruptos o tipos incorrectos en la base de datos.
- **Mitigación:**
  - Validación de tipos y rangos tanto en `js/app.js` (`anio` entre 1900 y 2030) como en `firestore.rules` (`validCarData`).

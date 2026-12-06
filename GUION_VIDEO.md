# Guion del video – Entrega final (máx. 10 min)

**Meta:** ~9:30 min. Mostrar la app funcionando, la red (F12 → Network) para evidenciar el backend, y el código de cada parte.

## Antes de grabar (checklist)
- [ ] Backend reiniciado: `npm start` en `PROYECTO` (puerto 3000).
- [ ] Frontend corriendo: `ng serve` (puerto 4200).
- [ ] Una cuenta **Administrador** y una cuenta **Usuario** (rol 2) con sus claves a mano. Si no existe el usuario, créalo desde *Gestión de usuarios*.
- [ ] Al menos 1 usuario rol 2 disponible para asignar.
- [ ] Navegador con F12 abierto en la pestaña **Network** (filtro `Fetch/XHR`), zoom 100 %.
- [ ] VS Code con estas pestañas abiertas: `signin.component.ts`, `auth.service.ts`, `jwt.interceptor.ts`, `admin.guard.ts`, `sidebar-items.ts`, `projects.service.ts`, `modal-project-detail.component.ts`, y en el backend `project.routes.js`, `project.service.js`, `error.middleware.js`.
- [ ] Cerrar pestañas/notificaciones ajenas. Grabar sin compresión (OBS o Xbox Game Bar, exportar MP4 original).

---

## 0:00 – 0:40 · Introducción (40 s)
**Pantalla:** README del repo o la app en el login.
**Decir:** "Soy [nombre], de [curso]. Esta es la entrega final: aplicación Angular 22 con backend Node/Express, Sequelize y PostgreSQL. Voy a mostrar tres cosas: autenticación con roles, el CRUD completo de proyectos con asignación de usuarios, y la estructura del código. Todo conectado al backend real."

## 0:40 – 2:40 · 1) Autenticación (2 min)
**Pantalla:** `/authentication/signin`.
1. **Login fallido:** clave incorrecta → aparece "Contraseña incorrecta". *Decir:* "El backend responde 401 con mensaje y el front lo muestra."
2. **Login correcto como Administrador.** En Network señalar `POST /auth/login` → 200 y la respuesta con `token`.
3. **Dashboard:** señalar "Bienvenido, …" y el rol **Administrador** (tarjeta y barra lateral/cabecera).
4. **Código (30–40 s):**
   - `signin.component.ts`: guarda `accessToken` en `sessionStorage` y navega al dashboard.
   - `auth.service.ts` → `getRoleInfoByToken()`: decodifica el JWT, lee `rol_id` (1 = Administrador, 2 = Usuario).
   - `jwt.interceptor.ts`: agrega `Authorization: Bearer` a cada petición.
5. **Menú por rol:** mostrar `sidebar-items.ts` (`rolAuthority`) y que el admin ve *Gestión de proyectos* y *Gestión de usuarios*.

## 2:40 – 3:10 · Control de acceso por rol (30 s)
- Cerrar sesión (menú del usuario → *Cerrar sesión*).
- Iniciar sesión como **Usuario**: Dashboard muestra rol **Usuario**, menú solo con *Mis proyectos*.
- Escribir en la URL `/page/users` → bloqueado por `admin.guard.ts` (pantalla 404 "No tienes permiso"). *Decir:* "Además el backend valida el rol con `checkRole`."
- Volver a entrar como **Administrador**.

## 3:10 – 7:40 · 2) Módulo de proyectos (4 min 30 s)
**Pantalla:** `Gestión de proyectos` con Network abierto.

**a) Consultar/listar (30 s)** – tabla con paginación y buscador (escribir una palabra y filtrar). Network: `GET /projects` → 200.

**b) Crear (50 s)** – *Nuevo Proyecto* → mostrar validaciones (campos vacíos / mínimo 3 y 5 caracteres) → llenar nombre y descripción → *Guardar*. Network: `POST /projects/create` → 201. Aparece en la tabla y el mensaje "Proyecto creado con éxito".

**c) Ver detalle (30 s)** – icono 👁: descripción, fecha, administrador responsable. Network: `GET /projects/:id`.

**d) Asignar usuarios (50 s)** – en el detalle, abrir el selector, elegir uno o más usuarios → *Asignar*. Network: `POST /projects/associate` → 200. Mostrar que aparecen en **Usuarios Asignados (n)** y que la tabla muestra "n usuario(s)" al cerrar.

**e) Retirar usuario (35 s)** – botón rojo "retirar" en un usuario asignado. Network: `DELETE /projects/disassociate` → 200. El contador baja y el usuario vuelve a estar disponible en el selector.

**f) Editar (40 s)** – icono ✏️, cambiar nombre/descripción → *Actualizar*. Network: `PUT /projects/update/:id` → 200. Ver el cambio en la tabla.

**g) Eliminar (35 s)** – icono 🗑️ → confirmación de SweetAlert → *Sí, eliminar*. Network: `DELETE /projects/delete/:id` → 200. Desaparece del listado.

**h) Vista del Usuario (30 s)** – (opcional si hay tiempo) entrar como Usuario: ve solo sus proyectos asignados, sin botones de crear/editar/eliminar.

## 7:40 – 9:30 · 3) Estructura y organización (1 min 50 s)
**Pantalla:** explorador de VS Code, frontend.
**Decir mientras se recorre:**
- `core/` → `AuthService`, guards (`auth.guard`, `admin.guard`) e interceptores (`jwt`, `error`). Responsabilidad: seguridad y transversales.
- `services/projects` y `services/users` → **toda** la comunicación HTTP; los componentes no llaman a `HttpClient` directamente.
- `pages/` → componentes de pantalla (`projects`, `users`) y modales (`modal-project-form` crear/editar con un solo componente, `modal-project-detail` detalle + asignación).
- `layout/` (header, sidebar, main-layout), `shared/` (breadcrumb, enums, utilidades), `environments/` (local, qa, prod).
- Componentes *standalone* y rutas con *lazy loading* (`app.routes.ts`).

**Pantalla:** backend `PROYECTO/src`.
- Capas: `routes` → `controllers` → `services` → `models`; `middleware` (`auth.middleware` con `authenticateToken` y `checkRole`, y `error.middleware` global).
- Mostrar `project.routes.js`: cada ruta protegida por rol.

## 9:30 – 10:00 · Cierre (30 s)
**Decir:** "Resumen: login con JWT y reconocimiento de rol, Dashboard con el rol, CRUD completo de proyectos, asignación y retiro de usuarios, y una estructura por capas. El código está en los repositorios `pw-proyecto-final` (frontend) y `pw-proyecto-backend`. Gracias."

---

## Tips de grabación
- Ensayar una vez completa; cronometrar. Si te pasas, recorta (h) y acorta la sección de código.
- Habla mientras haces cada acción y **nombra el endpoint** que aparece en Network: eso demuestra la interacción con el backend, que es lo que se evalúa.
- No muestres el contenido de `.env`.
- Exportar en MP4 sin recomprimir ni comprimir en ZIP; verificar que dure ≤ 10:00.

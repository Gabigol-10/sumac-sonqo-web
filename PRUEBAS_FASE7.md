# 🧪 PRUEBAS FASE 7 — SUMAC SONQO

**Fecha de inicio:** 21 de agosto de 2026  
**Objetivo:** Verificar todas las funcionalidades del sistema antes del deployment

---

## 📊 ESTADO DE VERIFICACIÓN (11 nov 2026)

### ✅ Verificación automatizada — COMPLETADA

La lógica de negocio, permisos y seguridad de los checklist 1-17 están cubiertos
por la suite de tests del backend (39/39 pasando):

| Suite | Cobertura |
|-------|-----------|
| `test_phase1.py` / `test_phase2.py` | Autenticación, registro, roles, encuentros, actividades, reflexiones, encuestas, asistencia |
| `test_posts.py` | Comunidad: posts, comentarios, avisos destacados, permisos de eliminación |
| `test_phase5_fixes.py` | Seguridad de datos personales (my_attendance, reflexiones anónimas, rutas) |
| `test_phase6_admin_ui.py` | CRUD admin, regla del último admin, moderación, control de asistencia, reglas de encuestas |

- Registro: rechaza duplicados, contraseña mínima, rol PARTICIPANT por defecto
- Login/logout: credenciales inválidas, usuarios desactivados, cookie HttpOnly
- Protección de rutas y aislamiento de datos entre usuarios
- Regla del último admin activo (degradar/desactivar)
- Encuestas: voto único, resultados solo tras votar, edición bloqueada con votos
- Build de producción del frontend exitoso (Vite, code-splitting activo)

### ⏳ Verificación visual/UX — PENDIENTE (revisión manual del equipo)

Los ítems de presentación visual (animaciones GSAP, modo oscuro, responsive,
mensajes de error en pantalla) requieren revisión manual en el navegador con
ambos roles (admin y participante).

---

## 📋 CHECKLIST DE PRUEBAS

### ✅ PREPARACIÓN
- [ ] Backend corriendo en `http://127.0.0.1:8000`
- [ ] Frontend corriendo en `http://localhost:5173` o `5174`
- [ ] Base de datos con seed ejecutado (usuarios de prueba creados)
- [ ] Navegadores: Chrome/Edge para pruebas

**Credenciales de Prueba:**
- Admin: `admin1@sumacsonqo.org` / `admin123`
- Participante 1: `gabriel@sumacsonqo.org` / `gabriel123`
- Participante 2: `maria@sumacsonqo.org` / `maria123`

---

## 🔐 1. AUTENTICACIÓN Y SEGURIDAD

### 1.1 Registro de Usuario
- [ ] Nuevo usuario puede registrarse con datos válidos
- [ ] Sistema rechaza email duplicado
- [ ] Sistema rechaza contraseña < 6 caracteres
- [ ] Después de registrarse, redirige a /login (NO auto-login)
- [ ] Usuario nuevo tiene rol PARTICIPANT por defecto

### 1.2 Login
- [ ] Admin puede hacer login con credenciales correctas
- [ ] Participante puede hacer login con credenciales correctas
- [ ] Sistema rechaza credenciales incorrectas
- [ ] Sistema rechaza usuario desactivado (probar después de desactivar uno)
- [ ] Cookie HttpOnly se establece correctamente

### 1.3 Logout
- [ ] Logout cierra sesión correctamente
- [ ] Después de logout, no se puede acceder a rutas privadas
- [ ] Redirige a /login

### 1.4 Protección de Rutas
- [ ] Usuario no autenticado no puede acceder a rutas privadas
- [ ] PARTICIPANT no puede acceder a rutas /admin/*
- [ ] ADMIN puede acceder a todas las rutas

### 1.5 Regla del Último Admin Activo
- [ ] NO se puede degradar al último admin activo (debe mostrar error)
- [ ] NO se puede desactivar al último admin activo (debe mostrar error)
- [ ] Se puede degradar admin si hay múltiples activos
- [ ] Se puede desactivar admin si hay múltiples activos

---

## 👤 2. PERFIL DE USUARIO

### 2.1 Ver Perfil
- [ ] Usuario puede ver su perfil con datos correctos
- [ ] Muestra rol correctamente (badge de ADMIN o PARTICIPANT)

### 2.2 Editar Perfil
- [ ] Usuario puede cambiar nombre y apellido
- [ ] Usuario puede cambiar contraseña
- [ ] Sistema rechaza email duplicado al cambiar
- [ ] Cambios se guardan correctamente

---

## 📅 3. ENCUENTROS (PARTICIPANTE)

### 3.1 Listar Encuentros
- [ ] Participante ve solo encuentros publicados
- [ ] Muestra información correcta (título, tema, fecha, hora, ubicación)
- [ ] Muestra estado de asistencia propia (my_attendance)
- [ ] Encuentra próximos y pasados están separados/identificables

### 3.2 Detalle de Encuentro
- [ ] Puede ver detalle de encuentro publicado
- [ ] Muestra toda la información del encuentro
- [ ] Muestra reflexiones aprobadas
- [ ] NO muestra reflexiones pendientes de aprobación

### 3.3 Confirmar Asistencia
- [ ] Participante puede cambiar estado a CONFIRMED
- [ ] Participante puede cambiar estado a PENDING (cancelar confirmación)
- [ ] Participante NO puede marcarse como ATTENDED
- [ ] Participante NO puede marcarse como ABSENT
- [ ] Cambios se reflejan inmediatamente

---

## 📋 4. ACTIVIDADES (PARTICIPANTE)

### 4.1 Mis Actividades
- [ ] Participante ve SOLO sus actividades asignadas
- [ ] NO ve actividades de otros participantes
- [ ] Muestra información correcta (título, descripción, fecha límite)
- [ ] Muestra estado correcto (PENDING/IN_PROGRESS/COMPLETED)

### 4.2 Cambiar Estado
- [ ] Participante puede cambiar estado de su actividad
- [ ] Puede marcar como IN_PROGRESS
- [ ] Puede marcar como COMPLETED
- [ ] NO puede cambiar estado de actividades ajenas

### 4.3 Filtros
- [ ] Filtro por estado funciona correctamente
- [ ] Filtro "Todas" muestra todas sus actividades

---

## ✅ 5. ASISTENCIA (PARTICIPANTE)

### 5.1 Historial de Asistencia
- [ ] Participante ve solo SU historial de asistencia
- [ ] NO ve asistencia de otros participantes
- [ ] Muestra encuentros próximos y pasados
- [ ] Muestra estado correcto para cada encuentro

### 5.2 Estadísticas
- [ ] Muestra confirmaciones correctas
- [ ] Muestra asistencias correctas
- [ ] Calcula tasa de asistencia correctamente

---

## 📖 6. REFLEXIONES (PARTICIPANTE)

### 6.1 Crear Reflexión
- [ ] Participante puede crear reflexión pública (con su nombre)
- [ ] Participante puede crear reflexión anónima
- [ ] Reflexión anónima NO muestra user_id ni nombre del autor
- [ ] Sistema guarda user_id real para auditoría (verificar con admin después)

### 6.2 Listar Reflexiones
- [ ] Participante ve solo reflexiones aprobadas
- [ ] NO ve reflexiones pendientes de aprobación
- [ ] Reflexiones anónimas NO muestran autor
- [ ] Reflexiones públicas SÍ muestran autor

---

## 📊 7. ENCUESTAS (PARTICIPANTE)

### 7.1 Listar Encuestas
- [ ] Participante ve solo encuestas activas
- [ ] NO ve encuestas inactivas

### 7.2 Votar
- [ ] Participante puede votar en encuesta activa
- [ ] Sistema rechaza voto duplicado (mismo usuario, misma encuesta)
- [ ] NO puede votar en encuesta inactiva

### 7.3 Ver Resultados
- [ ] Participante NO puede ver resultados sin haber votado (403)
- [ ] DESPUÉS de votar, puede ver resultados
- [ ] Resultados muestran conteo correcto por opción

---

## 💬 8. COMUNIDAD (PARTICIPANTE)

### 8.1 Posts
- [ ] Participante puede crear post
- [ ] Puede ver todos los posts
- [ ] Posts destacados (avisos) se muestran primero o identificados
- [ ] Participante puede eliminar SUS propios posts
- [ ] Participante NO puede eliminar posts ajenos

### 8.2 Comentarios
- [ ] Participante puede comentar en cualquier post
- [ ] Puede eliminar SUS propios comentarios
- [ ] Autor del post puede eliminar comentarios en SU post
- [ ] NO puede eliminar comentarios ajenos en posts ajenos

### 8.3 Avisos
- [ ] Avisos destacados se identifican claramente (pin icon o badge)
- [ ] Participante NO puede destacar posts

---

## 🎛️ 9. DASHBOARD ADMIN

### 9.1 Estadísticas
- [ ] Muestra total de participantes activos correctamente
- [ ] Muestra total de administradores correctamente
- [ ] Muestra encuentros (total, publicados, borradores)
- [ ] Muestra tasa de asistencia promedio
- [ ] Muestra actividades activas
- [ ] Muestra encuestas activas
- [ ] Muestra reflexiones pendientes
- [ ] Muestra total de posts

### 9.2 Actualización en Tiempo Real
- [ ] Al crear un encuentro, contador se actualiza al recargar dashboard
- [ ] Al crear una actividad, contador se actualiza
- [ ] Estadísticas reflejan cambios del sistema

---

## 👥 10. GESTIÓN DE USUARIOS (ADMIN)

### 10.1 Listar Usuarios
- [ ] Admin ve TODOS los usuarios (activos e inactivos)
- [ ] Muestra rol correctamente (badge)
- [ ] Muestra estado activo/inactivo

### 10.2 Filtros
- [ ] Filtro "Todos" muestra todos
- [ ] Filtro "Administradores" muestra solo ADMIN
- [ ] Filtro "Participantes" muestra solo PARTICIPANT
- [ ] Filtro "Inactivos" muestra solo is_active=false

### 10.3 Promover/Degradar Roles
- [ ] Admin puede promover PARTICIPANT a ADMIN
- [ ] Admin puede degradar ADMIN a PARTICIPANT (si no es el último)
- [ ] Sistema rechaza degradar último admin activo
- [ ] Cambios se reflejan inmediatamente

### 10.4 Activar/Desactivar
- [ ] Admin puede desactivar usuario (si no es último admin)
- [ ] Admin puede reactivar usuario desactivado
- [ ] Usuario desactivado NO puede hacer login
- [ ] Usuario desactivado con sesión activa es rechazado en próximas requests

---

## 📅 11. GESTIÓN DE ENCUENTROS (ADMIN)

### 11.1 Crear Encuentro
- [ ] Admin puede crear encuentro borrador (is_published=false)
- [ ] Admin puede crear encuentro publicado directamente
- [ ] Al publicar, se crean registros de asistencia para TODOS los usuarios activos
- [ ] Formulario valida campos requeridos

### 11.2 Editar Encuentro
- [ ] Admin puede editar información de encuentro
- [ ] Puede cambiar de borrador a publicado
- [ ] Al cambiar a publicado, se crean registros de asistencia
- [ ] Cambios se guardan correctamente

### 11.3 Publicar/Despublicar
- [ ] Admin puede publicar encuentro borrador
- [ ] Admin puede despublicar encuentro publicado
- [ ] Sistema solicita confirmación

### 11.4 Eliminar Encuentro
- [ ] Admin puede eliminar encuentro
- [ ] Sistema solicita confirmación
- [ ] Encuentro se elimina de la lista

### 11.5 Filtros
- [ ] Filtro "Todos" muestra todos
- [ ] Filtro "Publicados" muestra solo is_published=true
- [ ] Filtro "Borradores" muestra solo is_published=false

---

## 📋 12. GESTIÓN DE ACTIVIDADES (ADMIN)

### 12.1 Crear Actividad
- [ ] Admin puede crear actividad vinculada a un encuentro
- [ ] Puede asignar a múltiples participantes (selector múltiple)
- [ ] Puede dejar sin asignar
- [ ] Formulario valida campos requeridos

### 12.2 Editar Actividad
- [ ] Admin puede editar información de actividad
- [ ] Puede cambiar asignaciones (agregar/quitar participantes)
- [ ] Puede cambiar estado
- [ ] Cambios se guardan correctamente

### 12.3 Eliminar Actividad
- [ ] Admin puede eliminar actividad
- [ ] Sistema solicita confirmación
- [ ] Actividad se elimina de la lista

### 12.4 Filtros
- [ ] Filtros por estado funcionan correctamente
- [ ] Muestra participantes asignados correctamente

---

## ✅ 13. CONTROL DE ASISTENCIA (ADMIN)

### 13.1 Ver Asistencia por Encuentro
- [ ] Admin puede seleccionar un encuentro
- [ ] Muestra TODOS los participantes del encuentro
- [ ] Muestra estado de asistencia de cada uno

### 13.2 Modificar Asistencia
- [ ] Admin puede cambiar estado a PENDING
- [ ] Admin puede cambiar estado a CONFIRMED
- [ ] Admin puede cambiar estado a ATTENDED
- [ ] Admin puede cambiar estado a ABSENT
- [ ] Cambios se reflejan inmediatamente

### 13.3 Estadísticas
- [ ] Muestra contadores correctos (pendientes, confirmados, asistidos, ausentes)

---

## 📖 14. MODERACIÓN DE REFLEXIONES (ADMIN)

### 14.1 Listar Reflexiones
- [ ] Admin ve TODAS las reflexiones (aprobadas y pendientes)
- [ ] Admin ve autor REAL de reflexiones anónimas
- [ ] Muestra estado de aprobación correctamente

### 14.2 Aprobar/Rechazar
- [ ] Admin puede aprobar reflexión pendiente
- [ ] Admin puede rechazar reflexión aprobada
- [ ] Cambios se reflejan inmediatamente
- [ ] Solo reflexiones aprobadas son visibles para participantes

### 14.3 Filtros
- [ ] Filtro "Todas" muestra todas
- [ ] Filtro "Aprobadas" muestra solo is_approved=true
- [ ] Filtro "Pendientes" muestra solo is_approved=false

---

## 📊 15. GESTIÓN DE ENCUESTAS (ADMIN)

### 15.1 Crear Encuesta
- [ ] Admin puede crear encuesta con pregunta y opciones
- [ ] Mínimo 2 opciones requeridas
- [ ] Puede agregar/quitar opciones dinámicamente
- [ ] Se crea como activa por defecto

### 15.2 Editar Encuesta
- [ ] Admin puede editar encuesta SIN votos
- [ ] Sistema rechaza edición de encuesta CON votos (400)
- [ ] Mensaje de error es claro

### 15.3 Eliminar Encuesta
- [ ] Admin puede eliminar encuesta SIN votos
- [ ] Sistema rechaza eliminación de encuesta CON votos (400)
- [ ] Mensaje de error es claro

### 15.4 Activar/Desactivar
- [ ] Admin puede activar encuesta inactiva
- [ ] Admin puede desactivar encuesta activa
- [ ] Solo encuestas activas son visibles para participantes

### 15.5 Ver Resultados
- [ ] Admin puede ver resultados sin haber votado
- [ ] Resultados muestran conteo correcto

---

## 💬 16. MODERACIÓN DE COMUNIDAD (ADMIN)

### 16.1 Crear Aviso Destacado
- [ ] Admin puede crear aviso destacado desde interfaz admin
- [ ] Sistema ejecuta flujo de 2 pasos (POST + PUT /pin) correctamente
- [ ] Aviso aparece destacado inmediatamente
- [ ] Visible para todos los participantes

### 16.2 Destacar/Quitar Post
- [ ] Admin puede destacar post existente
- [ ] Admin puede quitar destaque de post
- [ ] Cambios se reflejan inmediatamente

### 16.3 Eliminar Posts
- [ ] Admin puede eliminar cualquier post (propio o ajeno)
- [ ] Sistema solicita confirmación
- [ ] Post se elimina de la lista

### 16.4 Filtros
- [ ] Filtro "Todos" muestra todos
- [ ] Filtro "Avisos Destacados" muestra solo is_pinned=true
- [ ] Filtro "Posts Normales" muestra solo is_pinned=false

---

## 🔄 17. INTERACCIONES ENTRE ROLES

### 17.1 Admin Actuando como Participante
- [ ] Admin puede ver encuentros como participante
- [ ] Admin puede confirmar su asistencia
- [ ] Admin puede crear reflexiones
- [ ] Admin puede votar en encuestas
- [ ] Admin tiene sus propias actividades asignadas

### 17.2 Cambios de Admin Visibles para Participantes
- [ ] Al publicar encuentro, participantes lo ven inmediatamente (recargar)
- [ ] Al aprobar reflexión, participantes la ven
- [ ] Al activar encuesta, participantes la ven
- [ ] Al destacar aviso, participantes lo ven

### 17.3 Cambios de Participantes Visibles para Admin
- [ ] Al crear reflexión, admin la ve en moderación
- [ ] Al confirmar asistencia, admin ve el cambio
- [ ] Al votar encuesta, contador aumenta para admin
- [ ] Al crear post, admin lo ve en moderación de comunidad

---

## 🐛 BUGS ENCONTRADOS

### Bug #1
**Descripción:**  
**Pasos para reproducir:**  
**Resultado esperado:**  
**Resultado actual:**  
**Severidad:** [Alta/Media/Baja]

---

## ✅ CONCLUSIONES

**Total de pruebas automatizadas:** 39  
**Total de pruebas automatizadas exitosas:** 39  
**Total de bugs abiertos:** 0  

**Estado general:** Listo para deployment. La lógica de negocio está verificada
automáticamente (39/39 tests). Pendiente solo la revisión visual/UX en navegador
por parte del equipo antes del despliegue final (ver DEPLOYMENT.md).

---

**Fecha de finalización:** 11 de noviembre de 2026 (verificación automatizada)  
**Probado por:** Suite pytest del backend (39/39 ✅) + build Vite exitoso

# 🚀 Guía de Despliegue — Sumac Sonqo (Fase 8)

Esta guía lleva la aplicación a producción usando servicios gratuitos:

| Componente | Servicio | Plan |
|-----------|----------|------|
| Frontend (React) | [Vercel](https://vercel.com) | Free |
| Backend (FastAPI) | [Render](https://render.com) | Free |
| Base de datos (PostgreSQL) | Render PostgreSQL | Free (90 días) |

> Alternativas para la base de datos con plan gratuito permanente:
> [Neon](https://neon.tech) o [Supabase](https://supabase.com). Solo cambia
> la `DATABASE_URL` (empieza con `postgresql://`) en los pasos de abajo.

---

## 1. Requisitos previos

- El código en un repositorio de **GitHub** (público o privado).
- Cuentas gratuitas en **Vercel** y **Render** (se registran con GitHub).

---

## 2. Backend en Render

### Opción A — Blueprint (recomendada)

1. En Render: **New → Blueprint** y selecciona el repositorio.
2. Render detecta el `render.yaml` de la raíz y crea automáticamente:
   - Servicio web `sumac-sonqo-api` (FastAPI + uvicorn)
   - Base de datos PostgreSQL `sumac-sonqo-db`
3. Render te pedirá completar **CORS_ORIGINS** (queda pendiente hasta el paso 4).
   Puedes dejarlo vacío por ahora y editarlo después desde el dashboard.
4. Al terminar el despliegue obtendrás la URL del backend, ej:
   `https://sumac-sonqo-api.onrender.com`

### Opción B — Manual

1. **New → Web Service** → conectar el repo.
2. Configuración:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Variables de entorno (Environment):
   - `ENVIRONMENT=production`
   - `SECRET_KEY=` (generar con `python -c "import secrets; print(secrets.token_hex(32))"`)
   - `DATABASE_URL=` (string de conexión de tu PostgreSQL)
   - `CORS_ORIGINS=` (se completa en el paso 4)
   - `COOKIE_SAMESITE=none`
4. Crear la base de datos: **New → PostgreSQL** y copiar su *Internal Database URL*.

### 2.1 Definir el código de administradores

En Render → servicio `sumac-sonqo-api` → **Environment**, completa también:

- `ADMIN_REGISTRATION_CODE = un-codigo-que-solo-tu-sabas`
  (es el que permite crear cuentas de ADMIN desde la página de registro;
  compártelo solo con los coordinadores del grupo)

Con la base de datos vacía, cualquier persona puede registrarse como
participante desde la app. El primer administrador tiene dos caminos:

- **Opción A (recomendada):** registrarse en la app normalmente marcando
  "Soy coordinador/a" e ingresando el código de arriba.
- **Opción B:** crearlo desde la **Shell** del servicio en Render:

  ```bash
  python create_admin.py Nombre Apellido admin@tucapilla.org UnaClaveSegura123
  ```

> Este script NO borra datos (a diferencia de `seed.py`, que solo funciona en
> desarrollo). Los demás admins también pueden promoverse desde el panel de
> administración (Gestión de Usuarios).

---

## 3. Frontend en Vercel

1. En Vercel: **Add New → Project** → importar el mismo repo.
2. Configuración detectada automáticamente:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. En **Environment Variables** agregar:
   - `VITE_API_URL = https://sumac-sonqo-api.onrender.com/api`
   (usa la URL real de tu backend + `/api`)
4. **Deploy**. Obtendrás la URL del frontend, ej:
   `https://sumac-sonqo.vercel.app`

> El `vercel.json` incluido en `frontend/` ya configura el rewrite de SPA
> para que React Router funcione con enlaces directos.

---

## 4. Conectar backend ↔ frontend

1. En Render → servicio `sumac-sonqo-api` → **Environment**:
   - `CORS_ORIGINS = https://sumac-sonqo.vercel.app`
   (exactamente la URL de Vercel, sin `/` final)
2. Guardar y esperar el redeploy automático.

---

## 5. Verificación final

- [ ] `https://<backend>.onrender.com/` responde el mensaje de bienvenida
- [ ] `https://<backend>.onrender.com/docs` muestra Swagger
- [ ] Login con el admin creado en el paso 2.1 funciona
- [ ] La sesión persiste al recargar (cookie HttpOnly)
- [ ] Navegación directa a `https://<frontend>.vercel.app/encuentros` funciona (SPA rewrite)
- [ ] Crear un encuentro como admin y confirmarlo como participante

---

## 6. Dominio personalizado (opcional)

1. En Vercel → Settings → Domains → agregar `app.tucapilla.org`.
2. En Render → Settings → Custom Domains → agregar `api.tucapilla.org`.
3. Actualizar variables:
   - Vercel: `VITE_API_URL=https://api.tucapilla.org/api`
   - Render: `CORS_ORIGINS=https://app.tucapilla.org`
4. Con dominios hermanos (mismo sitio) puedes cambiar `COOKIE_SAMESITE=lax`.

---

## ⚠️ Notas importantes

- **Plan free de Render:** el servicio "duerme" tras inactividad; la primera
  petición tarda ~30-50s en despertar. Es normal.
- **Render PostgreSQL free** expira a los 90 días; para uso permanente migrar a
  Neon/Supabase (gratis) cambiando solo `DATABASE_URL`.
- **Seguridad:** `SECRET_KEY` nunca se commitea; vive como variable de entorno.
- **Backups:** programarlos desde el proveedor de la base de datos.
- El `sqlite` local (`sumac_sonqo.db`) NO se usa en producción.

---

## Desarrollo local (recordatorio)

```bash
# Backend (http://localhost:8000)
cd backend
pip install -r requirements.txt
python seed.py              # datos de prueba (solo desarrollo)
uvicorn app.main:app --reload

# Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Usuarios de prueba (desarrollo): `admin1@sumacsonqo.org` / `admin123`

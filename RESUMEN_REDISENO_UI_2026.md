# 🎨 RESUMEN — Rediseño UI/UX 2026 (Sumac Sonqo)

## ✅ Implementación completa — Build y lint sin errores

Rediseño visual integral del frontend manteniendo intactos el backend, la lógica de autenticación (AuthContext, cookies HttpOnly) y las rutas protegidas.

---

## 📦 Cambios de dependencias

```bash
npm uninstall gsap
npm install motion @fontsource-variable/bricolage-grotesque @fontsource-variable/inter
```

---

## 🎨 Sistema de diseño (tokens en `src/styles/index.css`)

- **Paleta cálida:** coral `#E4584C`, terracota `#C96F4A`, ámbar `#E8A33D`, crema `#FBF7F0`
- **Dark mode cálido** (nunca azul frío) + respeta `prefers-color-scheme` si no hay preferencia guardada
- **Tipografía:** Bricolage Grotesque (display, auto-hospedada) + Inter (cuerpo)
- Radios redondeados generosos, sombras cálidas en capas, glassmorphism en navbar/bottom-nav/tarjetas auth
- Motivo de marca **AndeanHeart**: corazón estilizado con greca escalonada andina (logo, favicon, estados vacíos)

## ✨ Componentes nuevos

1. `AndeanHeart.jsx` — motivo SVG de marca (variantes solid/outline/duotone, latido opcional)
2. `OrganicBackground.jsx` — blobs SVG con degradados + trama punteada andina (pantallas auth)
3. `Skeleton.jsx` — SkeletonHero, SkeletonCard, SkeletonList, DashboardSkeleton
4. `EmptyState.jsx` — estados vacíos cálidos con corazón animado
5. `FeedbackBurst.jsx` — confirmación con check + corazones flotando

## 🔧 Páginas transformadas

- **Login / Registro** — split layout, tarjeta glass, errores con shake, toggle password animado
- **Dashboard participante** — hero-card de próximo encuentro con countdown, quick-actions, stats con stagger, skeletons
- **Encuentros / Detalle** — stagger de tarjetas, hero-card, FeedbackBurst al confirmar asistencia
- **Encuestas** — FeedbackBurst al votar, barras de resultados animadas con degradado
- **Mis Actividades** — stats animadas, filtros con aria-pressed, FeedbackBurst al completar
- **Comunidad, Asistencia, Reflexiones y 8 páginas admin** — spinners reemplazados por skeletons
- **Navbar / BottomNav / Sidebar** — AndeanHeart, glass, indicador píldora animado en móvil

## 🗑️ Eliminado

- `gsap` (dependencia), `src/utils/gsap.js`, `src/hooks/useScrollAnimation.js`, `src/hooks/useReducedMotion.js`, `LoadingSpinner.jsx`, docs GSAP obsoletos

## 🌐 Accesibilidad (AA)

- Foco visible con outline ámbar de 3px en todos los interactivos
- Objetivos táctiles de 44px mínimo, labels en formularios, `aria-pressed`/`role`/`aria-label` donde aplica
- `prefers-reduced-motion` respetado en el 100% de animaciones

## 🔧 Infra visual

- `index.html` — theme-color dual (claro `#E4584C` / oscuro `#171210`)
- `favicon.svg` — nuevo, basado en AndeanHeart
- Fuentes auto-hospedadas vía fontsource (sin CDNs externos, sin imágenes por URL)

Documentación técnica completa: `frontend/ANIMACIONES_MOTION.md`

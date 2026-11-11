# 🎬 Sistema de Animaciones — Motion (Framer Motion)

## 📦 Stack

- **`motion`** (Framer Motion) — única librería de animación del frontend
- **CSS keyframes** (`src/styles/animations.css`) — loops decorativos y micro-estados
- GSAP fue **eliminado** por completo (helpers, hooks y dependencia)

---

## 🧭 Principios

1. **Solo `transform` y `opacity`** — animaciones fluidas a 60fps (jank-free)
2. **Duraciones 150–400ms** — rápidas y discretas, nunca lentas
3. **`prefers-reduced-motion`** — toda animación se desactiva con `useReducedMotion()` de `motion/react`
4. **Feedback inmediato** — confirmaciones visuales para acciones importantes (asistir, votar, completar)

---

## 📁 Archivos Clave

| Archivo | Rol |
|---|---|
| `src/styles/index.css` | Tokens de diseño (paleta cálida, sombras, radios) |
| `src/styles/animations.css` | Keyframes CSS + media query global reduced-motion |
| `src/components/common/AndeanHeart.jsx` | Motivo visual de marca (latido opcional) |
| `src/components/common/Skeleton.jsx` | Skeletons de carga (reemplazan spinners) |
| `src/components/common/FeedbackBurst.jsx` | Confirmación animada con corazones |
| `src/components/common/EmptyState.jsx` | Estados vacíos amigables |
| `src/components/common/OrganicBackground.jsx` | Blobs SVG de fondo en auth |

---

## ✨ Patrones de Uso

### Entrada escalonada (stagger)

```jsx
import { motion, useReducedMotion } from 'motion/react';

const prefersReducedMotion = useReducedMotion();

<motion.div
  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, delay: Math.min(i * 0.07, 0.35), ease: 'easeOut' }}
>
  {/* tarjeta */}
</motion.div>
```

### Confirmación de acción (FeedbackBurst)

```jsx
import FeedbackBurst from '../components/common/FeedbackBurst';

const [burst, setBurst] = useState(false);

const onConfirm = async () => {
  await api.confirm(...);
  setBurst(true);
  setTimeout(() => setBurst(false), 1600);
};

<FeedbackBurst show={burst} message="¡Asistencia confirmada!" />
```

Integrado en: confirmar asistencia (EncounterDetailPage), votar encuesta (SurveysPage), completar actividad (MyActivitiesPage).

### Transiciones de página (App.jsx)

```jsx
<AnimatePresence mode="wait">
  <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    {/* rutas lazy */}
  </motion.div>
</AnimatePresence>
```

### Barra de resultados animada (encuestas)

```jsx
<motion.div
  initial={prefersReducedMotion ? false : { width: 0 }}
  animate={{ width: `${percentage}%` }}
  transition={{ duration: 0.5, ease: 'easeOut' }}
/>
```

---

## ⚠️ Reglas

- **Nunca** animar `width`/`height`/`top`/`left` en elementos grandes (excepción: barras de progreso pequeñas)
- **Nunca** usar `whileTap`/`whileHover` sin guardar `prefersReducedMotion`
- Skeletons (`SkeletonList`, `SkeletonCard`, `SkeletonHero`, `DashboardSkeleton`) para toda carga de página — **sin spinners full-page**
- Botones interactivos: mínimo 44px de alto, feedback `whileTap`

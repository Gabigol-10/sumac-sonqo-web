# 🎨 Sistema de Animaciones GSAP - Sumac Sonqo

## 📦 Instalación Completada

- **GSAP 3.x** instalado y configurado
- **ScrollTrigger** plugin integrado
- Sistema completamente compatible con dark/light mode
- Respeta `prefers-reduced-motion` para accesibilidad

---

## 📁 Archivos Creados

### Utilidades Core
- `frontend/src/utils/gsap.js` - Helpers de animación reutilizables
- `frontend/src/styles/animations.css` - Keyframes y clases CSS adicionales

### Hooks Personalizados
- `frontend/src/hooks/useReducedMotion.js` - Detecta preferencias de accesibilidad
- `frontend/src/hooks/useScrollAnimation.js` - Animaciones al hacer scroll (ScrollTrigger)

---

## ✨ Componentes Mejorados

### 🔐 Páginas de Autenticación (Login & Register)
**Mejoras implementadas:**
- ✅ Fondo con gradiente animado sutil (`animated-gradient-bg`)
- ✅ Card con entrada slide-up + fade (0.6s)
- ✅ Logo heart con bounce animation al montar
- ✅ Formulario con fade-in retardado
- ✅ Errores con shake horizontal
- ✅ Toggle password con rotación 180° suave
- ✅ Inputs con focus animado (transform + shadow)

**Animaciones:**
```javascript
- Card: slideUp(0.6s, 40px distance)
- Logo: bounce(0.3s delay)
- Form: fadeIn(0.4s delay)
- Errors: shake(horizontal)
- Toggle: rotate(180°)
```

---

### 🏠 Dashboard Page
**Mejoras implementadas:**
- ✅ Header con slide-down desde arriba
- ✅ Stats cards con stagger animation (0.1s entre cada una)
- ✅ Card de próximo encuentro con scale-up
- ✅ Contenido general con stagger (encuestas, avisos)

**Animaciones:**
```javascript
- Header: slideDown(0.5s, 20px)
- Stats: staggerChildren(0.5s duration, 0.1s stagger)
- Encuentro: scaleUp(0.6s, from 0.95)
- Content: staggerChildren(0.5s, 0.15s stagger)
```

---

### 🧭 Navbar
**Mejoras implementadas:**
- ✅ Theme toggle con rotación animada (180°)
- ✅ Heart logo con pulse en hover
- ✅ Avatar con pulse al hacer click
- ✅ Todos los botones responden con feedback visual

**Animaciones:**
```javascript
- Theme toggle: rotate(180°, back.out ease)
- Heart hover: pulse(scale 1.15)
- Avatar click: pulse(scale 1.1)
```

---

### 📅 Encuentros & 📊 Encuestas Pages
**Mejoras implementadas:**
- ✅ Header con slide-down
- ✅ Lista de items con stagger animation
- ✅ Cards aparecen progresivamente al cargar

**Animaciones:**
```javascript
- Header: slideDown(0.5s)
- List items: staggerChildren(0.5s, 0.1-0.12s stagger)
```

---

## 🎯 Helpers de Animación Disponibles

### Básicas
```javascript
import { fadeIn, slideUp, slideDown, scaleUp } from '../../utils/gsap';

// Fade simple
fadeIn(element, { duration: 0.4, delay: 0 });

// Slide desde abajo
slideUp(element, { duration: 0.6, distance: 30 });

// Slide desde arriba
slideDown(element, { duration: 0.5, distance: 20 });

// Scale con fade
scaleUp(element, { duration: 0.5, from: 0.9 });
```

### Avanzadas
```javascript
import { staggerChildren, shake, bounce, rotate, pulse } from '../../utils/gsap';

// Animar hijos con retraso entre cada uno
staggerChildren(container, { 
  duration: 0.5, 
  stagger: 0.1,
  selector: '> .card' // opcional
});

// Shake para errores
shake(element);

// Bounce para éxitos
bounce(element);

// Rotación
rotate(element, { degrees: 180, duration: 0.3 });

// Pulse/escala temporal
pulse(element, { scale: 1.05, repeat: 1 });
```

### Efectos Especiales
```javascript
import { createRipple, hoverLift } from '../../utils/gsap';

// Ripple effect (Material Design)
button.addEventListener('click', (e) => {
  createRipple(e, button);
});

// Hover lift automático
hoverLift(cardElement);
```

---

## 🪝 Uso de Hooks

### useReducedMotion
```javascript
import { useReducedMotion } from '../../hooks/useReducedMotion';

function MyComponent() {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!prefersReducedMotion) {
      // Solo animar si el usuario NO prefiere movimiento reducido
      slideUp(element);
    }
  }, [prefersReducedMotion]);
}
```

### useScrollAnimation
```javascript
import { useScrollAnimation } from '../../hooks/useScrollAnimation';

function MyComponent() {
  const elementRef = useScrollAnimation('fadeUp', { 
    duration: 0.6,
    start: 'top 85%'
  });

  return <div ref={elementRef}>Contenido que animará al entrar en viewport</div>;
}

// Tipos de animación disponibles:
// - 'fadeUp' (default)
// - 'fadeIn'
// - 'scaleUp'
// - 'slideLeft'
// - 'slideRight'
```

---

## 🎨 Mejoras CSS Globales

### Botones
- ✅ Hover con lift (translateY -2px)
- ✅ Click con scale down (0.97-0.98)
- ✅ Ghost buttons con scale en hover
- ✅ Transiciones suaves en todos los estados

### Cards
- ✅ Hover con lift (-2px) y shadow elevation
- ✅ Transiciones en transform y box-shadow

### Inputs
- ✅ Focus con transform translateY(-1px)
- ✅ Shadow animado con color primary
- ✅ Shake animation en inputs con error

### Stats Cards
- ✅ Hover con lift más pronunciado (-4px)
- ✅ Shadow elevation en hover

---

## ♿ Accesibilidad

### Respeto por prefers-reduced-motion
Todas las animaciones respetan la configuración del sistema:

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Los hooks React también verifican esta preferencia:
```javascript
const prefersReducedMotion = useReducedMotion();
if (!prefersReducedMotion) {
  // Aplicar animaciones
}
```

### Contraste WCAG AA
- ✅ Todos los colores usan variables CSS definidas en ambos temas
- ✅ Ningún color hardcodeado que rompa dark/light mode
- ✅ Shadows ajustadas para cada tema

---

## 🚀 Performance

### Optimizaciones implementadas:
- ✅ Uso de `transform` y `opacity` (GPU-accelerated)
- ✅ Evitar animaciones de `width`, `height`, `top`, `left`
- ✅ `will-change` solo cuando es necesario
- ✅ Cleanup de animaciones al desmontar componentes
- ✅ ScrollTrigger con `once: true` por defecto

### Recomendaciones:
```javascript
// ✅ BUENO - GPU accelerated
gsap.to(element, { x: 100, opacity: 0.5 });

// ❌ EVITAR - Causa reflow
gsap.to(element, { left: '100px', width: '200px' });
```

---

## 🌗 Compatibilidad con Dark/Light Mode

### Todas las animaciones usan variables CSS:
```css
--color-primary
--color-surface
--color-text
--shadow-md
--shadow-primary
```

### Ejemplo de animación theme-aware:
```javascript
// ✅ Correcto - usa variables CSS
element.style.background = 'var(--color-surface)';

// ❌ Incorrecto - hardcodea color
element.style.background = '#FFFFFF';
```

---

## 📝 Cómo Agregar Animaciones a Nuevas Páginas

### Patrón recomendado:

```javascript
import { useRef, useEffect } from 'react';
import { slideDown, staggerChildren } from '../../utils/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function MyPage() {
  const headerRef = useRef(null);
  const listRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [loading, setLoading] = useState(true);

  // Animar después de cargar datos
  useEffect(() => {
    if (!loading && !prefersReducedMotion) {
      slideDown(headerRef.current, { duration: 0.5 });
      staggerChildren(listRef.current, { stagger: 0.1 });
    }
  }, [loading, prefersReducedMotion]);

  return (
    <>
      <div ref={headerRef}>Header</div>
      <div ref={listRef}>
        <div className="card">Item 1</div>
        <div className="card">Item 2</div>
      </div>
    </>
  );
}
```

---

## 🐛 Troubleshooting

### Las animaciones no se ejecutan
1. Verificar que `prefersReducedMotion` no esté bloqueándolas
2. Asegurarse de que el elemento existe antes de animar (`element.current`)
3. Verificar que las animaciones se ejecuten después de cargar datos

### Animaciones entrecortadas
1. Usar `transform` en lugar de `top/left`
2. Evitar animar muchos elementos simultáneamente
3. Reducir la duración o el número de elementos con stagger

### Conflictos con CSS
1. Verificar que no haya `!important` en transiciones CSS
2. Asegurarse de que GSAP tenga control completo sobre las propiedades animadas

---

## 🎉 Resultado Final

La aplicación ahora tiene:
- ✨ Interfaz moderna y dinámica
- 🎯 Feedback visual inmediato en interacciones
- 🌊 Transiciones fluidas entre estados
- ♿ Totalmente accesible con respeto por prefers-reduced-motion
- 🌗 Compatible con dark y light mode
- ⚡ Optimizada para 60fps

---

**Documentación generada:** Fase 7 - Mejoras UI con GSAP
**Fecha:** Implementación completa
**Estado:** ✅ Producción ready

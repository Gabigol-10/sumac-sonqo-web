import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Registrar plugins
gsap.registerPlugin(ScrollTrigger);

// Configuración global
gsap.defaults({
  duration: 0.6,
  ease: 'power2.out'
});

// ============================================================
// HELPERS DE ANIMACIÓN REUTILIZABLES
// ============================================================

/**
 * Fade in simple
 */
export const fadeIn = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { opacity: 0 },
    {
      opacity: 1,
      duration: options.duration || 0.4,
      delay: options.delay || 0,
      ease: options.ease || 'power2.out',
      ...options
    }
  );
};

/**
 * Slide up con fade
 */
export const slideUp = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { 
      opacity: 0, 
      y: options.distance || 30 
    },
    {
      opacity: 1,
      y: 0,
      duration: options.duration || 0.6,
      delay: options.delay || 0,
      ease: options.ease || 'power2.out',
      ...options
    }
  );
};

/**
 * Slide down con fade
 */
export const slideDown = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { 
      opacity: 0, 
      y: options.distance || -30 
    },
    {
      opacity: 1,
      y: 0,
      duration: options.duration || 0.5,
      delay: options.delay || 0,
      ease: options.ease || 'power2.out',
      ...options
    }
  );
};

/**
 * Scale up con fade
 */
export const scaleUp = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { 
      opacity: 0, 
      scale: options.from || 0.9 
    },
    {
      opacity: 1,
      scale: 1,
      duration: options.duration || 0.5,
      delay: options.delay || 0,
      ease: options.ease || 'back.out(1.2)',
      ...options
    }
  );
};

/**
 * Stagger children animation
 */
export const staggerChildren = (container, options = {}) => {
  const children = container.children || container.querySelectorAll(options.selector || '> *');
  
  return gsap.fromTo(
    children,
    {
      opacity: 0,
      y: options.distance || 20
    },
    {
      opacity: 1,
      y: 0,
      duration: options.duration || 0.5,
      stagger: options.stagger || 0.1,
      ease: options.ease || 'power2.out',
      delay: options.delay || 0,
      ...options
    }
  );
};

/**
 * Shake horizontal (para errores)
 */
export const shake = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { x: -10 },
    {
      x: 10,
      repeat: 3,
      yoyo: true,
      duration: 0.1,
      ease: 'power1.inOut',
      ...options
    }
  ).then(() => {
    gsap.set(element, { x: 0 });
  });
};

/**
 * Bounce (para éxitos)
 */
export const bounce = (element, options = {}) => {
  return gsap.fromTo(
    element,
    { scale: 0 },
    {
      scale: 1,
      duration: 0.6,
      ease: 'elastic.out(1, 0.5)',
      ...options
    }
  );
};

/**
 * Rotate animation
 */
export const rotate = (element, options = {}) => {
  return gsap.to(element, {
    rotation: options.degrees || 180,
    duration: options.duration || 0.3,
    ease: options.ease || 'power2.inOut',
    ...options
  });
};

/**
 * Pulse effect
 */
export const pulse = (element, options = {}) => {
  return gsap.to(element, {
    scale: options.scale || 1.05,
    duration: options.duration || 0.3,
    yoyo: true,
    repeat: options.repeat || 1,
    ease: 'power1.inOut',
    ...options
  });
};

/**
 * Ripple effect para botones (Material Design style)
 */
export const createRipple = (event, element) => {
  const ripple = document.createElement('span');
  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.5);
    left: ${x}px;
    top: ${y}px;
    pointer-events: none;
    transform: scale(0);
  `;

  element.style.position = 'relative';
  element.style.overflow = 'hidden';
  element.appendChild(ripple);

  gsap.to(ripple, {
    scale: 2,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
    onComplete: () => ripple.remove()
  });
};

/**
 * Hover lift effect
 */
export const hoverLift = (element) => {
  element.addEventListener('mouseenter', () => {
    gsap.to(element, {
      y: -4,
      duration: 0.3,
      ease: 'power2.out'
    });
  });

  element.addEventListener('mouseleave', () => {
    gsap.to(element, {
      y: 0,
      duration: 0.3,
      ease: 'power2.out'
    });
  });
};/**
 * Page Transition (Fade + Slide short)
 */
export const pageTransition = (element, options = {}) => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return gsap.set(element, { opacity: 1, y: 0 });

  return gsap.fromTo(
    element,
    { opacity: 0, y: 15 },
    {
      opacity: 1,
      y: 0,
      duration: options.duration || 0.3,
      ease: 'power2.out',
      clearProps: 'all',
      ...options
    }
  );
};

/**
 * Scroll Reveal
 */
export const scrollReveal = (element, options = {}) => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  return gsap.fromTo(
    element,
    { opacity: 0, y: options.distance || 30 },
    {
      scrollTrigger: {
        trigger: element,
        start: options.start || 'top 85%',
        once: true,
      },
      opacity: 1,
      y: 0,
      duration: options.duration || 0.5,
      ease: 'power2.out',
      ...options
    }
  );
};

/**
 * Input focus animation
 */
export const animateInputFocus = (container, isFocused) => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const icon = container.querySelector('svg');
  if (icon) {
    gsap.to(icon, {
      color: isFocused ? 'var(--color-primary)' : 'var(--color-text-light)',
      scale: isFocused ? 1.1 : 1,
      duration: 0.2,
    });
  }
};

export default gsap;

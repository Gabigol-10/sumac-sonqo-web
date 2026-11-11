import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Hook para animaciones al hacer scroll
 * Anima elementos cuando entran en el viewport
 */
export function useScrollAnimation(animation = 'fadeUp', options = {}) {
  const elementRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!elementRef.current || prefersReducedMotion) return;

    const element = elementRef.current;
    
    // Configuraciones de animación por tipo
    const animations = {
      fadeUp: {
        from: { opacity: 0, y: 30 },
        to: { opacity: 1, y: 0 }
      },
      fadeIn: {
        from: { opacity: 0 },
        to: { opacity: 1 }
      },
      scaleUp: {
        from: { opacity: 0, scale: 0.9 },
        to: { opacity: 1, scale: 1 }
      },
      slideLeft: {
        from: { opacity: 0, x: -30 },
        to: { opacity: 1, x: 0 }
      },
      slideRight: {
        from: { opacity: 0, x: 30 },
        to: { opacity: 1, x: 0 }
      }
    };

    const selectedAnimation = animations[animation] || animations.fadeUp;

    // Set initial state
    gsap.set(element, selectedAnimation.from);

    // Create scroll trigger
    const scrollTrigger = ScrollTrigger.create({
      trigger: element,
      start: options.start || 'top 85%',
      once: options.once !== false, // Por defecto solo anima una vez
      onEnter: () => {
        gsap.to(element, {
          ...selectedAnimation.to,
          duration: options.duration || 0.6,
          ease: options.ease || 'power2.out',
          delay: options.delay || 0
        });
      }
    });

    // Cleanup
    return () => {
      scrollTrigger.kill();
    };
  }, [animation, options, prefersReducedMotion]);

  return elementRef;
}

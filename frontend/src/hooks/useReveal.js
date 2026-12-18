import { useEffect, useRef, useState } from 'react';

/**
 * Single-fire IntersectionObserver hook for GPU-friendly scroll reveal animations.
 * Respects prefers-reduced-motion automatically.
 */
export function useReveal(options = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (visible || !ref.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: options.threshold, rootMargin: options.rootMargin }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible, options.threshold, options.rootMargin]);

  return [ref, visible];
}

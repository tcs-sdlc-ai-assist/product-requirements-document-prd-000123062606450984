import { useState, useEffect } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Returns `true` when the user's OS / browser has requested reduced motion.
 * Listens for live changes so the value stays in sync.
 */
export function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(QUERY).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(QUERY);

    const handler = (event: MediaQueryListEvent): void => {
      setPrefersReduced(event.matches);
    };

    mql.addEventListener('change', handler);
    // Sync in case the value changed between render and effect
    setPrefersReduced(mql.matches);

    return () => {
      mql.removeEventListener('change', handler);
    };
  }, []);

  return prefersReduced;
}

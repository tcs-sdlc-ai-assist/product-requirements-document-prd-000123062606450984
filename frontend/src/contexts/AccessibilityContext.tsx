import React, { createContext, useContext, useState, useCallback } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

// ---- Types ------------------------------------------------------------------

interface AccessibilityContextValue {
  /** Whether the OS / browser requests reduced motion. */
  prefersReducedMotion: boolean;
  /** App-level high-contrast toggle (user preference). */
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
}

// ---- Context ----------------------------------------------------------------

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

// ---- Provider ---------------------------------------------------------------

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const prefersReducedMotion = useReducedMotion();
  const [highContrast, setHighContrastState] = useState<boolean>(false);

  const setHighContrast = useCallback((enabled: boolean) => {
    setHighContrastState(enabled);
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{ prefersReducedMotion, highContrast, setHighContrast }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

// ---- Hook -------------------------------------------------------------------

/**
 * Access accessibility preferences.
 * Must be used within an `<AccessibilityProvider>`.
 */
export function useAccessibility(): AccessibilityContextValue {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error(
      'useAccessibility must be used within an <AccessibilityProvider>',
    );
  }
  return ctx;
}

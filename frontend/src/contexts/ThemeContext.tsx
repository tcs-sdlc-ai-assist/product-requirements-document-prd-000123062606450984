import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Theme } from '../lib/tokens';
import { DEFAULT_THEME } from '../lib/tokens';

// ---- Types ------------------------------------------------------------------

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

// ---- Context ----------------------------------------------------------------

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ---- Storage key ------------------------------------------------------------

const STORAGE_KEY = 'margin-theme';

// ---- Helpers ----------------------------------------------------------------

function applyThemeClass(theme: Theme): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // localStorage may be unavailable (SSR, privacy mode)
  }
  return DEFAULT_THEME;
}

// ---- Provider ---------------------------------------------------------------

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(readStoredTheme);

  // Apply the class on mount and whenever the theme changes
  useEffect(() => {
    applyThemeClass(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Silently ignore write failures
    }
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ---- Hook -------------------------------------------------------------------

/**
 * Access the current theme and controls.
 * Must be used within a `<ThemeProvider>`.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
}

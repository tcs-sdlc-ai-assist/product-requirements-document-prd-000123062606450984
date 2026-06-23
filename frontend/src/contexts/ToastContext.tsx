import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';

// ---- Types ------------------------------------------------------------------

export type ToastVariant = 'default' | 'success' | 'error' | 'warning';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

// ---- Context ----------------------------------------------------------------

const ToastContext = createContext<ToastContextValue | null>(null);

// ---- Auto-dismiss duration --------------------------------------------------

const AUTO_DISMISS_MS = 5000;

// ---- Variant styles ---------------------------------------------------------

const variantClasses: Record<ToastVariant, string> = {
  default:
    'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-foreground)]',
  success:
    'border-[var(--color-success)] bg-[var(--color-success-light)] text-[var(--color-success-foreground)]',
  error:
    'border-[var(--color-error)] bg-[var(--color-error-light)] text-[var(--color-error-foreground)]',
  warning:
    'border-[var(--color-warning)] bg-[var(--color-warning-light)] text-[var(--color-warning-foreground)]',
};

// ---- Provider ---------------------------------------------------------------

interface ToastProviderProps {
  children: React.ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counterRef = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      counterRef.current += 1;
      const id = `toast-${counterRef.current}-${Date.now()}`;
      const newToast: Toast = { ...toast, id };
      setToasts((prev) => [...prev, newToast]);

      // Auto-dismiss
      setTimeout(() => {
        removeToast(id);
      }, AUTO_DISMISS_MS);
    },
    [removeToast],
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}

        {toasts.map((toast) => (
          <ToastPrimitive.Root
            key={toast.id}
            className={`rounded-md border p-4 shadow-sm ${variantClasses[toast.variant]}`}
            duration={AUTO_DISMISS_MS}
            onOpenChange={(open) => {
              if (!open) removeToast(toast.id);
            }}
          >
            <ToastPrimitive.Title className="text-sm font-semibold">
              {toast.title}
            </ToastPrimitive.Title>
            {toast.description && (
              <ToastPrimitive.Description className="mt-1 text-sm opacity-90">
                {toast.description}
              </ToastPrimitive.Description>
            )}
            <ToastPrimitive.Close
              className="absolute right-2 top-2 rounded p-1 opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              aria-label="Close notification"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}

        <ToastPrimitive.Viewport
          className="fixed bottom-4 right-4 z-50 flex max-w-[420px] flex-col gap-2"
          aria-live="polite"
        />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
};

// ---- Hook -------------------------------------------------------------------

/**
 * Access the toast notification system.
 * Must be used within a `<ToastProvider>`.
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return ctx;
}

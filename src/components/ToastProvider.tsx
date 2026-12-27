"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from "react";

type ToastType = "success" | "error" | "info";

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 3000;

// Each type gets an icon colour and a soft tint of the same colour behind it
const TYPE_STYLES: Record<ToastType, { color: string; tint: string }> = {
  success: { color: "var(--accent)", tint: "rgba(244, 195, 99, 0.16)" },
  error: { color: "var(--danger)", tint: "rgba(229, 96, 77, 0.16)" },
  info: { color: "var(--text-dim)", tint: "rgba(159, 179, 184, 0.16)" },
};

function ToastIcon({ type }: { type: ToastType }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "success" && <path d="m5 12.5 4.5 4.5L19 7.5" />}
      {type === "error" && (
        <>
          <path d="M12 6v7" />
          <path d="M12 17.5v.1" />
        </>
      )}
      {type === "info" && (
        <>
          <path d="M12 11v6" />
          <path d="M12 6.5v.1" />
        </>
      )}
    </svg>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = nextId.current++;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismissToast(id), TOAST_DURATION_MS);
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map((toast) => {
          const style = TYPE_STYLES[toast.type];
          return (
            <div
              key={toast.id}
              className="toast-item"
              onClick={() => dismissToast(toast.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                background: "var(--surface)",
                color: "var(--text)",
                padding: "12px 16px 12px 12px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
                fontSize: "14px",
                minWidth: "220px",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: "26px",
                  height: "26px",
                  borderRadius: "50%",
                  background: style.tint,
                  color: style.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <ToastIcon type={toast.type} />
              </span>
              {toast.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside <ToastProvider>");
  }
  return ctx;
}
"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";

type ToastType = "success" | "error";

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ msg: string; type: ToastType; open: boolean }>({
    msg: "",
    type: "success",
    open: false,
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, type: ToastType = "success") => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ msg, type, open: true });
    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, open: false }));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={`toast toast-${toast.type}${toast.open ? " show" : ""}`}
        id="toast"
        role="status"
        aria-live="polite"
      >
        <span>{toast.type === "success" ? "✓" : "✕"}</span>
        <span>{toast.msg}</span>
      </div>
    </ToastContext.Provider>
  );
}

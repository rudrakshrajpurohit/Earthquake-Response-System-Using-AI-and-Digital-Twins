// src/hooks/useToast.js
import { useState, useCallback } from "react";

/**
 * Simple toast hook.
 * Returns { toasts, showToast, dismissToast }
 *
 * Usage:
 *   const { toasts, showToast } = useToast();
 *   showToast("Saved!", "success");
 */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info", duration = 3500) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, showToast, dismissToast };
}

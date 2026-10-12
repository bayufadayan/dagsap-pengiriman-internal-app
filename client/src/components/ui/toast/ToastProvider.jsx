import { useCallback, useMemo, useRef, useState } from "react";
import { ToastContainer } from "react-bootstrap";

import GlobalToast from "./GlobalToast";
import ToastContext from "./ToastContext";

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(({ message, variant = "info" }) => {
    nextId.current += 1;
    const id = nextId.current;

    setToasts((current) => [...current, { id, message, variant }].slice(-3));
    return id;
  }, []);

  const toastApi = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={toastApi}>
      {children}
      <ToastContainer className="global-toast-container" position="top-end">
        {toasts.map((toast) => (
          <GlobalToast key={toast.id} toast={toast} onClose={dismissToast} />
        ))}
      </ToastContainer>
    </ToastContext.Provider>
  );
}

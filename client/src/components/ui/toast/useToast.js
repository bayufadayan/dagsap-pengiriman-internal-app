import { useContext } from "react";

import ToastContext from "./ToastContext";

export default function useToast() {
  const toast = useContext(ToastContext);

  if (!toast) {
    throw new Error("useToast harus digunakan di dalam ToastProvider.");
  }

  return toast;
}

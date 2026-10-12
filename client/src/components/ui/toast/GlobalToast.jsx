import "./GlobalToast.css";

import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { Toast } from "react-bootstrap";

export default function GlobalToast({ toast, onClose }) {
  const icons = {
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
    info: Info,
  };
  const titles = {
    success: "Berhasil",
    error: "Terjadi Kesalahan",
    warning: "Peringatan",
    info: "Informasi",
  };
  const Icon = icons[toast.variant] ?? icons.info;
  const title = titles[toast.variant] ?? titles.info;

  return (
    <Toast
      className={`global-toast global-toast--${toast.variant}`}
      onClose={() => onClose(toast.id)}
      autohide
      delay={5500}
      role={toast.variant === "error" ? "alert" : "status"}
    >
      <Toast.Header closeButton closeLabel="Tutup notifikasi">
        <Icon size={17} aria-hidden="true" />
        <strong className="me-auto">{title}</strong>
      </Toast.Header>
      <Toast.Body>{toast.message}</Toast.Body>
    </Toast>
  );
}

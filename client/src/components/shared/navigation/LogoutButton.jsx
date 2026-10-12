import "./LogoutButton.css";

import { LogOut } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/features/auth/context/AuthContext";

import LogoutConfirmModal from "./LogoutConfirmModal";

export default function LogoutButton({ collapsed = false, danger = false }) {
  const { signOut } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleClose() {
    if (isSubmitting) return;
    setShowConfirm(false);
    setErrorMessage("");
  }

  async function handleLogout() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await signOut();
      setShowConfirm(false);
    } catch {
      setErrorMessage("Tidak bisa keluar. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const label = isSubmitting ? "Sedang keluar..." : "Keluar";

  return (
    <div className="logout-control">
      <button
        className={`logout-button${collapsed ? " logout-button--collapsed" : ""}${danger ? " logout-button--danger" : ""}`}
        type="button"
        onClick={() => setShowConfirm(true)}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        aria-label={label}
        title={label}
      >
        <LogOut size={18} aria-hidden="true" />
        <span>{label}</span>
      </button>

      <LogoutConfirmModal
        show={showConfirm}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
        onClose={handleClose}
        onConfirm={handleLogout}
      />
    </div>
  );
}

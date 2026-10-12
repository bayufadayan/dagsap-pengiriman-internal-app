import "./LogoutButton.css";

import { LogOut } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/features/auth/context/AuthContext";

export default function LogoutButton({ collapsed = false, danger = false }) {
  const { signOut } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await signOut();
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
        onClick={handleLogout}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        aria-label={label}
        title={label}
      >
        <LogOut size={18} aria-hidden="true" />
        <span>{label}</span>
      </button>
      {errorMessage && (
        <p className="logout-control__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

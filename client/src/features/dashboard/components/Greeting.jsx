import { useState, useRef, useEffect } from "react";
import useAuthStore from "@/stores/authStore";
import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

const ROLE_LABELS = {
  user: "User",
  pic: "PIC",
  driver: "Driver",
  super_admin: "Super Admin",
};

export default function Greeting() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const dropdownRef = useRef(null);

  const roles = user?.roles || [];
  const currentRole = user?.role;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePickRole = (role) => {
    if (role === currentRole) {
      setIsDropdownOpen(false);
      return;
    }

    setSelectedRole(role);
    setErrorMessage("");
    setIsDropdownOpen(false);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setSelectedRole(null);
    setErrorMessage("");
  };

  const handleConfirmSwitch = async () => {
    if (!selectedRole) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/switch-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        credentials: "include",
        body: JSON.stringify({ role: selectedRole }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengganti role");
      }

      setAuth({
        accessToken: result.data.accessToken,
        user: result.data.user,
      });

      window.location.href = "/";
    } catch (error) {
      setErrorMessage(error.message || "Terjadi kesalahan");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <div>
        <p className={cn(styles.greetingSmallText, "body-font mb-0")}>Halo,</p>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h1 className={cn(styles.greetingUsername, "header-font fw-bold mb-0")}>{user.name}</h1>

          {roles.length > 1 ? (
            <div className="dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary dropdown-toggle"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                {ROLE_LABELS[currentRole] || currentRole}
              </button>

              <ul className={cn("dropdown-menu", isDropdownOpen && "show")}>
                {roles.map((role) => (
                  <li key={role}>
                    <button
                      type="button"
                      className={cn("dropdown-item", role === currentRole && "active")}
                      onClick={() => handlePickRole(role)}
                    >
                      {ROLE_LABELS[role] || role}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            currentRole && <span className="badge text-bg-secondary">{ROLE_LABELS[currentRole] || currentRole}</span>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }} onClick={handleCloseModal}>
          <div className="modal-dialog modal-dialog-centered" onClick={(event) => event.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Ganti Role</h5>
                <button type="button" className="btn-close" onClick={handleCloseModal} disabled={isSubmitting} />
              </div>

              <div className="modal-body">
                <p className="mb-2">
                  Ganti role dari <strong>{ROLE_LABELS[currentRole] || currentRole}</strong> ke{" "}
                  <strong>{ROLE_LABELS[selectedRole] || selectedRole}</strong>?
                </p>

                <p className="text-muted small mb-0">Setelah role diganti, halaman akan dimuat ulang.</p>

                {errorMessage && <div className="alert alert-danger mt-3 mb-0 py-2">{errorMessage}</div>}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal} disabled={isSubmitting}>
                  Batal
                </button>

                <button type="button" className="btn btn-primary" onClick={handleConfirmSwitch} disabled={isSubmitting}>
                  {isSubmitting ? "Memproses..." : "Ganti Role"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import { useState } from "react";
import useAuthStore from "@/stores/authStore";
import styles from "./Greeting.module.css";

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

  const [selectedRole, setSelectedRole] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const roles = user?.roles || [];
  const currentRole = user?.role;
  const hasMultiRole = roles.length > 1;

  function handleOpenModal() {
    setSelectedRole(currentRole);
    setErrorMessage("");
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setSelectedRole(null);
    setErrorMessage("");
  }

  async function handleConfirmSwitch() {
    if (!selectedRole || selectedRole === currentRole) return;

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
  }

  if (!user) return null;

  return (
    <>
      <section className={styles.card}>
        <div className={styles.topRow}>
          <div className={styles.info}>
            <p className={styles.position}>{user.position || "Staff"}</p>
            <h1 className={styles.name} title={user.name}>
              {user.name}
            </h1>
            {user.location?.name && <p className={styles.location}>{user.location.name}</p>}
          </div>
        </div>

        <div className={styles.roleRow}>
          {hasMultiRole ? (
            <button
              type="button"
              className={`btn btn-sm btn-outline-primary ${styles.roleDropdownToggle}`}
              onClick={handleOpenModal}
            >
              {ROLE_LABELS[currentRole] || currentRole}
            </button>
          ) : (
            currentRole && <span className={styles.roleBadge}>{ROLE_LABELS[currentRole] || currentRole}</span>
          )}
        </div>
      </section>

      {isModalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
          onClick={handleCloseModal}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(event) => event.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Pilih Role</h5>
                <button type="button" className="btn-close" onClick={handleCloseModal} disabled={isSubmitting} />
              </div>

              <div className="modal-body">
                <p className="mb-3">Silakan pilih role yang ingin digunakan:</p>

                <div className="d-flex flex-column gap-2">
                  {roles.map((role) => (
                    <button
                      key={role}
                      type="button"
                      className={`btn text-start ${
                        selectedRole === role ? "btn-primary" : "btn-outline-secondary"
                      }`}
                      onClick={() => setSelectedRole(role)}
                      disabled={isSubmitting}
                    >
                      {ROLE_LABELS[role] || role}
                      {role === currentRole && " (Saat ini)"}
                    </button>
                  ))}
                </div>

                {errorMessage && <div className="alert alert-danger mt-3 mb-0 py-2">{errorMessage}</div>}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal} disabled={isSubmitting}>
                  Batal
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmSwitch}
                  disabled={isSubmitting || selectedRole === currentRole}
                >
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
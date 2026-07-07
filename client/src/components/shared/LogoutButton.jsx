import { useState } from "react";
import { LogOut } from "lucide-react";
import { Modal } from "react-bootstrap";

import MyButton from "@/components/ui/MyButton";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations";

export default function LogoutButton({
  variant = "sidebar",
  collapsed = false,
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const logoutMutation = useLogoutMutation();

  function handleConfirmLogout() {
    logoutMutation.mutate();
    setShowConfirm(false);
  }

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          className={`btn btn-outline-danger w-100 d-flex align-items-center gap-2 rounded-3 ${collapsed
              ? "justify-content-center"
              : "justify-content-start px-3"
            }`}
          onClick={() => setShowConfirm(true)}
          disabled={logoutMutation.isPending}
          title="Keluar"
        >
          <LogOut size={18} />
          {!collapsed && (
            <span>
              {logoutMutation.isPending ? "Memproses..." : "Keluar"}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-outline-danger d-flex align-items-center gap-2"
          onClick={() => setShowConfirm(true)}
          disabled={logoutMutation.isPending}
        >
          <LogOut size={16} />
          <span>
            {logoutMutation.isPending ? "Memproses..." : "Keluar"}
          </span>
        </button>
      )}

      <Modal
        show={showConfirm}
        onHide={() => setShowConfirm(false)}
        centered
      >
        <Modal.Body className="p-4">
          <h2
            className="header-font fw-bold mb-2"
            style={{
              color: "var(--airmail-ink)",
              fontSize: "1.1rem",
            }}
          >
            Keluar dari akun?
          </h2>

          <p
            className="body-font mb-4"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.75,
            }}
          >
            Anda perlu masuk kembali untuk mengakses sistem.
          </p>

          <div className="d-flex gap-2">
            <MyButton
              variant="outline"
              onClick={() => setShowConfirm(false)}
              disabled={logoutMutation.isPending}
            >
              Batal
            </MyButton>

            <MyButton
              onClick={handleConfirmLogout}
              disabled={logoutMutation.isPending}
              style={{
                backgroundColor: "#c8482a",
                borderColor: "#c8482a",
              }}
            >
              {logoutMutation.isPending ? "Memproses..." : "Keluar"}
            </MyButton>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
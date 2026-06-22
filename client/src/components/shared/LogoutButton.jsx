import { useState } from "react";
import { LogOut } from "lucide-react";
import { Modal } from "react-bootstrap";

import { MyButton } from "@/components/ui/MyButton";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations";

/**
 * LogoutButton — tombol logout reusable dengan konfirmasi sederhana.
 *
 * variant="sidebar": tampil sebagai item nav (ikon + label), dipakai
 * di dalam sidebar desktop (User/PIC/Driver yang terang, atau Admin
 * yang gelap — lihat labelColor).
 * variant="menu": tampil sebagai baris menu penuh, dipakai di dalam
 * bottom sheet "Lainnya" pada mobile.
 *
 * labelColor: override warna teks & ikon untuk variant="sidebar".
 * Default tetap merah (#c8482a) untuk sidebar terang (DashboardShell).
 * Sidebar gelap (Admin) sebaiknya pass labelColor="rgba(255,255,255,0.85)"
 * agar tetap terbaca di atas background ink-blue solid.
 */
export default function LogoutButton({ variant = "sidebar", labelColor = "#c8482a" }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const logoutMutation = useLogoutMutation();

  function handleConfirmLogout() {
    logoutMutation.mutate();
    setShowConfirm(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        className="border-0 bg-transparent p-0 w-100 text-start"
        style={{ cursor: "pointer" }}
      >
        {variant === "sidebar" ? (
          <div className="dashboard-shell__nav-item" style={{ color: labelColor, opacity: 1 }}>
            <LogOut size={16} />
            Keluar
          </div>
        ) : (
          <div className="d-flex align-items-center gap-3 py-3 px-1">
            <LogOut size={20} color={labelColor} />
            <span className="body-font fw-medium" style={{ color: labelColor }}>
              Keluar
            </span>
          </div>
        )}
      </button>

      <Modal show={showConfirm} onHide={() => setShowConfirm(false)} centered>
        <Modal.Body className="p-4">
          <h2
            className="header-font fw-bold mb-2"
            style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}
          >
            Keluar dari akun?
          </h2>
          <p className="body-font mb-4" style={{ color: "var(--airmail-ink)", opacity: 0.75 }}>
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
              style={{ backgroundColor: "#c8482a", borderColor: "#c8482a" }}
            >
              {logoutMutation.isPending ? "Memproses..." : "Keluar"}
            </MyButton>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}

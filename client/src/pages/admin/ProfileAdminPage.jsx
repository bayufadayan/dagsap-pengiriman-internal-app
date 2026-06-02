import AdminLayout from "@/layouts/AdminLayout";
import { changePasswordRequest } from "@/api/authService";
import { getMyProfileApi, updateMyProfileApi } from "@/api/userService";
import { useCallback, useEffect, useState } from "react";
import { Alert, Breadcrumb, Form, Spinner } from "react-bootstrap";
import { LogOut, UserCircle, Save, LockKeyhole } from "lucide-react";
import useAuthStore from "@/stores/authStore";
import { useNavigate } from "react-router-dom";

export default function ProfileAdminPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [profile, setProfile] = useState(user || {});
  const [profileForm, setProfileForm] = useState({ fullname: "", phone: "" });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getMyProfileApi();
      setProfile(result.data);
      setProfileForm({
        fullname: result.data?.fullname || "",
        phone: result.data?.phone || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil profil admin.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleLogout = () => {
    if (window.confirm("Yakin ingin keluar?")) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      setIsSavingProfile(true);
      setError(null);
      setSuccess(null);
      const result = await updateMyProfileApi(profileForm);
      setProfile(result.data);
      setSuccess("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan profil.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      setIsSavingPassword(true);
      setError(null);
      setSuccess(null);
      await changePasswordRequest({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setSuccess("Password berhasil diubah.");
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengubah password.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <AdminLayout title="Profil Admin">
      <div className="d-flex flex-column gap-4 h-100" style={{ minHeight: 0 }}>
        <div>
          <Breadcrumb className="mb-3">
            <Breadcrumb.Item href="/admin">Admin</Breadcrumb.Item>
            <Breadcrumb.Item active>Profil</Breadcrumb.Item>
          </Breadcrumb>
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex align-items-center justify-content-center rounded-4 bg-primary-subtle text-primary"
              style={{ width: 48, height: 48 }}
            >
              <UserCircle size={24} />
            </div>
            <div>
              <h1 className="fs-5 fw-bold mb-0 text-dark">Profil Akun</h1>
              <div className="text-secondary small">
                Kelola profil dan keamanan akun administrator.
              </div>
            </div>
          </div>
        </div>

        {error && (
          <Alert variant="danger" className="mb-0 rounded-3">
            {error}
          </Alert>
        )}
        {success && (
          <Alert variant="success" className="mb-0 rounded-3">
            {success}
          </Alert>
        )}

        {isLoading ? (
          <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
            <Spinner animation="border" role="status" className="mx-auto mb-3" />
            <div className="fw-semibold text-secondary">Memuat profil admin...</div>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-12 col-md-6 col-xl-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 text-center h-100">
                <div
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-3 fw-bold fs-3"
                  style={{ width: 80, height: 80 }}
                >
                  {(profile?.fullname || "A").charAt(0)}
                </div>
                <h2 className="fs-5 fw-bold mb-1">{profile?.fullname || "Admin"}</h2>
                <p className="text-secondary small mb-3">{profile?.email || "-"}</p>
                <span className="badge bg-danger-subtle text-danger rounded-pill px-4 py-2">
                  {profile?.role || "ADMIN"}
                </span>
              </div>
            </div>

            <div className="col-12 col-xl-8 d-flex flex-column gap-4">
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
                  <div>
                    <h3 className="fs-6 fw-bold mb-1">Edit Profil</h3>
                    <div className="text-secondary small">Perbarui nama dan nomor telepon.</div>
                  </div>
                  <span className="badge bg-light text-secondary border">Aktif</span>
                </div>
                <Form onSubmit={handleSaveProfile}>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <Form.Label className="small fw-semibold text-secondary">
                        Nama Lengkap
                      </Form.Label>
                      <Form.Control
                        value={profileForm.fullname}
                        onChange={(e) =>
                          setProfileForm((current) => ({ ...current, fullname: e.target.value }))
                        }
                        required
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <Form.Label className="small fw-semibold text-secondary">Telepon</Form.Label>
                      <Form.Control
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((current) => ({ ...current, phone: e.target.value }))
                        }
                        placeholder="Nomor telepon"
                      />
                    </div>
                    <div className="col-12 d-flex justify-content-end">
                      <button
                        type="submit"
                        className="btn btn-primary rounded-pill px-4 fw-bold"
                        disabled={isSavingProfile}
                      >
                        {isSavingProfile ? (
                          "Menyimpan..."
                        ) : (
                          <>
                            <Save size={16} className="me-2" /> Simpan Profil
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </Form>
              </div>

              <div className="card border-0 shadow-sm rounded-4 p-4">
                <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
                  <div>
                    <h3 className="fs-6 fw-bold mb-1">Ganti Password</h3>
                    <div className="text-secondary small">
                      Gunakan password lama untuk mengamankan akun.
                    </div>
                  </div>
                  <LockKeyhole size={22} className="text-secondary" />
                </div>
                <Form onSubmit={handleChangePassword}>
                  <div className="row g-3">
                    <div className="col-12 col-md-4">
                      <Form.Label className="small fw-semibold text-secondary">
                        Password Lama
                      </Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.oldPassword}
                        onChange={(e) =>
                          setPasswordForm((current) => ({
                            ...current,
                            oldPassword: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <Form.Label className="small fw-semibold text-secondary">
                        Password Baru
                      </Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm((current) => ({
                            ...current,
                            newPassword: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <Form.Label className="small fw-semibold text-secondary">
                        Konfirmasi Password
                      </Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm((current) => ({
                            ...current,
                            confirmPassword: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="col-12 d-flex justify-content-end">
                      <button
                        type="submit"
                        className="btn btn-outline-primary rounded-pill px-4 fw-bold"
                        disabled={isSavingPassword}
                      >
                        {isSavingPassword ? "Menyimpan..." : "Ubah Password"}
                      </button>
                    </div>
                  </div>
                </Form>
              </div>

              <div className="card border-0 shadow-sm rounded-4 p-4 border border-danger-subtle bg-danger-subtle">
                <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
                  <div>
                    <h3 className="fs-6 fw-bold text-danger mb-1">Keluar Aplikasi</h3>
                    <div className="small text-danger opacity-75">
                      Akhiri sesi Anda di perangkat ini.
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="btn btn-danger rounded-pill px-4 fw-bold"
                  >
                    <LogOut size={16} className="me-2" /> Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

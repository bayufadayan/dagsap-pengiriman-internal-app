import { useEffect, useState } from "react";
import { Alert, Form, Spinner } from "react-bootstrap";
import { LogOut, Save, ShieldCheck, UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AdminLayout from "@/layouts/AdminLayout";
import { useMyProfileQuery } from "@/hooks/queries/useUserQueries";
import { useUpdateAdminProfileMutation } from "@/hooks/mutations/useAdminMutations";
import { PageHeader } from "@/components/features/admin/AdminSharedComponents";
import { formatDefaultLocation, formatUserPosition } from "@/lib/utils/adminUtils";
import { getApiErrorMessage } from "@/lib/utils/apiError";
import useAuthStore from "@/stores/authStore";

export default function ProfileAdminPage() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const profileQuery = useMyProfileQuery();
  const profile = profileQuery.data?.data;

  const [form, setForm] = useState({ fullname: "", phone: "" });
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!profile) return;

    setForm({
      fullname: profile.fullname || "",
      phone: profile.phone || "",
    });
  }, [profile]);

  const updateMutation = useUpdateAdminProfileMutation({
    onSuccess: () => setSuccessMessage("Profil berhasil diperbarui."),
  });

  function handleSubmit(event) {
    event.preventDefault();
    setSuccessMessage("");
    updateMutation.mutate(form);
  }

  function handleLogout() {
    const confirmed = window.confirm("Yakin ingin keluar dari akun admin?");
    if (!confirmed) return;

    logout();
    navigate("/login", { replace: true });
  }

  return (
    <AdminLayout title="Profil Admin">
      <div className="d-flex flex-column gap-4">
        <PageHeader
          title="Profil Admin"
          description="Kelola informasi profil akun administrator."
          icon={UserCircle}
          breadcrumb={[{ label: "Profil", active: true }]}
        />

        {profileQuery.isLoading ? (
          <div className="bg-white border rounded-4 shadow-sm p-5 text-center">
            <Spinner animation="border" className="mb-3" />
            <div className="small text-secondary">Memuat profil admin...</div>
          </div>
        ) : profileQuery.error ? (
          <Alert variant="danger" className="rounded-4">
            {getApiErrorMessage(profileQuery.error)}
          </Alert>
        ) : (
          <div className="row g-4">
            <div className="col-12 col-xl-4">
              <div className="bg-white border rounded-4 shadow-sm p-4 h-100">
                <div
                  className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center mb-3"
                  style={{ width: 72, height: 72 }}
                >
                  <ShieldCheck size={34} />
                </div>

                <h2 className="h5 fw-bold mb-1">{profile?.fullname || "-"}</h2>
                <div className="text-secondary small mb-3">{profile?.email || "-"}</div>

                <div className="d-flex flex-column gap-3 small">
                  <div>
                    <div className="text-secondary">Role</div>
                    <div className="fw-semibold">{profile?.role || "-"}</div>
                  </div>
                  <div>
                    <div className="text-secondary">Posisi</div>
                    <div className="fw-semibold">{formatUserPosition(profile)}</div>
                  </div>
                  <div>
                    <div className="text-secondary">Lokasi Default</div>
                    <div className="fw-semibold">{formatDefaultLocation(profile)}</div>
                  </div>
                </div>

                <button type="button" className="btn btn-outline-danger w-100 rounded-3 mt-4" onClick={handleLogout}>
                  <LogOut size={16} className="me-2" />
                  Keluar
                </button>
              </div>
            </div>

            <div className="col-12 col-xl-8">
              <div className="bg-white border rounded-4 shadow-sm p-4">
                <h2 className="h6 fw-bold mb-3">Informasi Profil</h2>

                {successMessage && (
                  <Alert variant="success" className="rounded-3 small">
                    {successMessage}
                  </Alert>
                )}

                {updateMutation.error && (
                  <Alert variant="danger" className="rounded-3 small">
                    {getApiErrorMessage(updateMutation.error)}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <Form.Label className="small fw-semibold text-secondary">Nama Lengkap</Form.Label>
                      <Form.Control
                        value={form.fullname}
                        onChange={(event) => setForm((current) => ({ ...current, fullname: event.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <Form.Label className="small fw-semibold text-secondary">Nomor Telepon</Form.Label>
                      <Form.Control
                        value={form.phone}
                        onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                        required
                      />
                    </div>

                    <div className="col-12">
                      <button type="submit" className="btn btn-primary rounded-3 fw-semibold" disabled={updateMutation.isPending}>
                        <Save size={16} className="me-2" />
                        {updateMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                    </div>
                  </div>
                </Form>
              </div>

              <div className="alert alert-info rounded-4 mt-4 mb-0 small">
                Fitur ubah password sudah ada di backend <code>/auth/change-password</code>, tapi service frontend-nya belum ada. Bisa dibuat setelah halaman admin utama aman.
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

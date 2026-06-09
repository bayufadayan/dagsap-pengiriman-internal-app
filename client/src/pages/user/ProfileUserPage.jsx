import { useEffect, useState } from "react";
import { Alert, Form } from "react-bootstrap";
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  Headphones,
  Info,
  Loader2,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  IdCard,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import UserLayout from "@/layouts/UserLayout";
import useAuthStore from "@/stores/authStore";

import { useMyProfileQuery } from "@/hooks/queries/useUserQueries";
import { useUpdateMyProfileMutation } from "@/hooks/mutations/useUserMutations";

import { updateProfileSchema } from "@/lib/validations/profileSchema";
import { getApiErrorMessage, getApiSuccessMessage } from "@/lib/utils/apiError";

function ProfileMenuItem({
  icon: Icon,
  title,
  description,
  danger = false,
  withBorder = true,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn w-100 text-start bg-white d-flex align-items-center gap-3 px-3 py-3 ${
        withBorder ? "border-bottom" : ""
      }`}
    >
      <div
        className={`d-flex align-items-center justify-content-center ${
          danger ? "text-danger" : "text-secondary"
        }`}
        style={{ width: 32 }}
      >
        <Icon size={20} />
      </div>

      <div className="flex-grow-1">
        <div className={`fw-bold small ${danger ? "text-danger" : "text-dark"}`}>{title}</div>
        <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
          {description}
        </div>
      </div>

      <ChevronRight size={18} className={danger ? "text-danger" : "text-secondary"} />
    </button>
  );
}

function AccountInfoRow({ icon: Icon, label, value, withBorder = true }) {
  return (
    <div
      className={`d-flex align-items-center gap-3 px-3 py-3 ${withBorder ? "border-bottom" : ""}`}
    >
      <div
        className="d-flex align-items-center justify-content-center text-secondary"
        style={{ width: 32 }}
      >
        <Icon size={20} />
      </div>

      <div>
        <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
          {label}
        </div>
        <div className="fw-medium small text-dark">{value}</div>
      </div>
    </div>
  );
}

function getPositionText(profile) {
  const positionName = profile?.position?.name;
  const divisionName = profile?.position?.division?.name;

  if (positionName && divisionName) return `${positionName} • ${divisionName}`;
  return positionName || divisionName || "-";
}

function getLocationText(profile) {
  const location = profile?.defaultLocation;

  if (!location) return "-";

  return [location.name, location.code].filter(Boolean).join(" • ");
}

function getInitials(name) {
  if (!name) return "U";

  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProfileUserPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const localUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const profileQuery = useMyProfileQuery();

  const profile = profileQuery.data?.data || localUser || {};

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullname: "",
    phone: "",
  });
  const [formError, setFormError] = useState(null);

  const updateProfileMutation = useUpdateMyProfileMutation({
    onSuccess: () => {
      setIsEditing(false);
      setFormError(null);
    },
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm({
      fullname: profile?.fullname || "",
      phone: profile?.phone || "",
    });
  }, [profile?.fullname, profile?.phone]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFormError(null);
    updateProfileMutation.reset();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validation = updateProfileSchema.safeParse(form);

    if (!validation.success) {
      setFormError(validation.error.issues?.[0]?.message || "Data profil belum valid.");
      return;
    }

    const payload = {};

    if (validation.data.fullname !== profile.fullname) {
      payload.fullname = validation.data.fullname;
    }

    if (validation.data.phone !== profile.phone) {
      payload.phone = validation.data.phone;
    }

    if (Object.keys(payload).length === 0) {
      setIsEditing(false);
      return;
    }

    try {
      await updateProfileMutation.mutateAsync(payload);
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Gagal memperbarui profil."));
    }
  }

  function handleCancelEdit() {
    setForm({
      fullname: profile?.fullname || "",
      phone: profile?.phone || "",
    });
    setFormError(null);
    updateProfileMutation.reset();
    setIsEditing(false);
  }

  function handleLogout() {
    const isConfirmed = window.confirm("Apakah kamu yakin ingin keluar?");

    if (!isConfirmed) return;

    logout();
    queryClient.clear();
    navigate("/login", { replace: true });
  }

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <p
              className="text-uppercase small fw-semibold text-primary mb-1"
              style={{ fontSize: "0.75rem" }}
            >
              Akun
            </p>

            <h1 className="fs-5 fw-bold mb-1">Profil Saya</h1>
            <p className="text-secondary small mb-0">Kelola informasi akun kamu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center"
            style={{ width: 44, height: 44 }}
          >
            <Bell size={20} />
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style={{ fontSize: "0.7rem" }}
            >
              2
            </span>
          </button>
        </header>

        {profileQuery.isLoading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : profileQuery.isError ? (
          <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4">
            Gagal mengambil data profil. Silakan muat ulang.
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => profileQuery.refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-12 col-lg-4">
              <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm h-100">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold flex-shrink-0 shadow-sm"
                    style={{ width: 80, height: 80, fontSize: "1.8rem" }}
                  >
                    {getInitials(profile?.fullname)}
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-bold fs-5 mb-1">{profile?.fullname || "-"}</div>
                    <div className="text-secondary small">{profile?.email || "-"}</div>

                    <span className="badge bg-primary-subtle text-primary rounded-pill mt-2 px-3 py-1">
                      {profile?.role || "USER"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 row g-3">
                  <div className="col-12 col-sm-6 col-lg-12">
                    <div className="bg-light border rounded-4 p-3 h-100">
                      <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
                        NIK / Employee ID
                      </div>
                      <div className="fw-bold small mt-1">{profile?.employee_id || "-"}</div>
                    </div>
                  </div>

                  <div className="col-12 col-sm-6 col-lg-12">
                    <div className="bg-light border rounded-4 p-3 h-100">
                      <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
                        Telepon
                      </div>
                      <div className="fw-bold small mt-1">{profile?.phone || "-"}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="bg-light border rounded-4 p-3 h-100">
                      <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
                        Posisi / Divisi
                      </div>
                      <div className="fw-bold small mt-1">{getPositionText(profile)}</div>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="bg-light border rounded-4 p-3 h-100">
                      <div className="text-secondary" style={{ fontSize: "0.8rem" }}>
                        Lokasi Default
                      </div>
                      <div className="fw-bold small mt-1">{getLocationText(profile)}</div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="col-12 col-lg-8 d-flex flex-column gap-4">
              <section>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="fs-6 fw-bold mb-0">Informasi Akun</h2>

                  {!isEditing && (
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm rounded-3 d-inline-flex align-items-center gap-1"
                      onClick={() => setIsEditing(true)}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                  )}
                </div>

                <div className="bg-white border rounded-4 overflow-hidden shadow-sm">
                  {!isEditing ? (
                    <>
                      <AccountInfoRow
                        icon={UserRound}
                        label="Nama Lengkap"
                        value={profile?.fullname || "-"}
                      />
                      <AccountInfoRow icon={Mail} label="Email" value={profile?.email || "-"} />
                      <AccountInfoRow
                        icon={Phone}
                        label="Nomor Telepon"
                        value={profile?.phone || "-"}
                      />
                      <AccountInfoRow
                        icon={IdCard}
                        label="Employee ID"
                        value={profile?.employee_id || "-"}
                      />
                      <AccountInfoRow
                        icon={BriefcaseBusiness}
                        label="Posisi"
                        value={profile?.position?.name || "-"}
                      />
                      <AccountInfoRow
                        icon={Building2}
                        label="Divisi"
                        value={profile?.position?.division?.name || "-"}
                      />
                      <AccountInfoRow
                        icon={MapPin}
                        label="Lokasi Default"
                        value={profile?.defaultLocation?.address || getLocationText(profile)}
                      />
                      <AccountInfoRow
                        icon={ShieldCheck}
                        label="Role Akses"
                        value={profile?.role || "USER"}
                        withBorder={false}
                      />
                    </>
                  ) : (
                    <Form className="p-3 p-lg-4" onSubmit={handleSubmit}>
                      {formError && (
                        <Alert variant="danger" className="small rounded-3 mb-3">
                          {formError}
                        </Alert>
                      )}

                      {updateProfileMutation.isSuccess && (
                        <Alert variant="success" className="small rounded-3 mb-3">
                          {getApiSuccessMessage(
                            updateProfileMutation.data,
                            "Profil berhasil diperbarui.",
                          )}
                        </Alert>
                      )}

                      <div className="row g-3">
                        <div className="col-12">
                          <Form.Label className="small fw-semibold text-secondary">
                            Nama Lengkap
                          </Form.Label>
                          <Form.Control
                            name="fullname"
                            value={form.fullname}
                            onChange={handleChange}
                            disabled={updateProfileMutation.isPending}
                          />
                        </div>

                        <div className="col-12">
                          <Form.Label className="small fw-semibold text-secondary">
                            Nomor Telepon
                          </Form.Label>
                          <Form.Control
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            disabled={updateProfileMutation.isPending}
                          />
                        </div>

                        <div className="col-12 d-flex justify-content-end gap-2">
                          <button
                            type="button"
                            className="btn btn-light border rounded-3"
                            onClick={handleCancelEdit}
                            disabled={updateProfileMutation.isPending}
                          >
                            <X size={15} className="me-1" />
                            Batal
                          </button>

                          <button
                            type="submit"
                            className="btn btn-primary rounded-3"
                            disabled={updateProfileMutation.isPending}
                          >
                            {updateProfileMutation.isPending ? (
                              <>
                                <Loader2 size={15} className="me-1 animate-spin" />
                                Menyimpan...
                              </>
                            ) : (
                              <>
                                <Save size={15} className="me-1" />
                                Simpan
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </Form>
                  )}
                </div>
              </section>

              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <h2 className="fs-6 fw-bold mb-3">Keamanan</h2>

                  <div className="bg-white border rounded-4 overflow-hidden shadow-sm h-100">
                    <ProfileMenuItem
                      icon={LockKeyhole}
                      title="Ubah Kata Sandi"
                      description="Perbarui kata sandi akun kamu"
                      withBorder={false}
                      onClick={() =>
                        alert(
                          "Fitur ubah kata sandi akan diterapkan setelah endpoint change password dipakai.",
                        )
                      }
                    />
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <h2 className="fs-6 fw-bold mb-3">Bantuan</h2>

                  <div className="bg-white border rounded-4 overflow-hidden shadow-sm h-100">
                    <ProfileMenuItem
                      icon={Headphones}
                      title="Hubungi Admin"
                      description="Butuh bantuan? Hubungi admin"
                      onClick={() => alert("Silakan hubungi admin aplikasi.")}
                    />

                    <ProfileMenuItem
                      icon={Info}
                      title="Tentang SPID"
                      description="Versi 1.0.0"
                      withBorder={false}
                    />
                  </div>
                </div>
              </div>

              <section
                className="bg-white border border-danger-subtle rounded-4 overflow-hidden shadow-sm mt-2"
                style={{ backgroundColor: "#FFF7F7" }}
              >
                <ProfileMenuItem
                  icon={LogOut}
                  title="Keluar dari Akun"
                  description="Keluar dari akun dan kembali ke halaman login"
                  danger
                  withBorder={false}
                  onClick={handleLogout}
                />
              </section>
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}

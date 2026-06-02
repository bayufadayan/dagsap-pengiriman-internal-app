import { useState, useEffect } from "react";
import {
  Bell,
  ChevronRight,
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  LockKeyhole,
  Headphones,
  Info,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserLayout from "@/layouts/UserLayout";
import useAuthStore from "@/stores/authStore";
import { getMyProfileApi } from "@/api/userService";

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

// Helper buat bikin inisial nama (Misal: Bayu Fadayan -> BF)
function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProfileUserPage() {
  const navigate = useNavigate();
  // Ambil data user dari lokal (Zustand) buat render awal, dan fungsi logout
  const { user: localUser, logout } = useAuthStore();

  // State profil (Awalnya diset dari lokal, nanti di-update kalau API sukses)
  const [profile, setProfile] = useState(localUser || {});

  // Fetch profil fresh dari backend di background
  useEffect(() => {
    const fetchFreshProfile = async () => {
      try {
        const res = await getMyProfileApi();
        if (res.success) {
          setProfile(res.data);
        }
      } catch (error) {
        console.error("Gagal menarik data profil terbaru", error);
      }
    };
    fetchFreshProfile();
  }, []);

  const handleLogout = () => {
    if (confirm("Apakah kamu yakin ingin keluar?")) {
      logout(); // Hapus token & user data di Zustand + LocalStorage
      navigate("/login", { replace: true });
    }
  };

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

        <div className="row g-4">
          {/* Kolom Kiri: Info Singkat (Lebar 4 kolom di laptop) */}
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
                      Nama Lengkap
                    </div>
                    <div className="fw-bold small mt-1">{profile?.fullname || "-"}</div>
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
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Detail & Menu (Lebar 8 kolom di laptop) */}
          <div className="col-12 col-lg-8 d-flex flex-column gap-4">
            <section>
              <h2 className="fs-6 fw-bold mb-3">Informasi Akun</h2>

              <div className="bg-white border rounded-4 overflow-hidden shadow-sm">
                <AccountInfoRow
                  icon={UserRound}
                  label="Nama Lengkap"
                  value={profile?.fullname || "-"}
                />
                <AccountInfoRow icon={Mail} label="Email" value={profile?.email || "-"} />
                <AccountInfoRow icon={Phone} label="Nomor Telepon" value={profile?.phone || "-"} />
                <AccountInfoRow
                  icon={ShieldCheck}
                  label="Role Akses"
                  value={profile?.role || "USER"}
                  withBorder={false}
                />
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
                    onClick={() => alert("Fitur ubah kata sandi segera hadir!")}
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
                    onClick={() => alert("Hubungi admin di ext. 123")}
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
      </div>
    </UserLayout>
  );
}

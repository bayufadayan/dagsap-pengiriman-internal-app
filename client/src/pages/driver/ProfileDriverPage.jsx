import { useEffect, useMemo, useState } from "react";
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
  ClipboardCheck,
  Truck,
  CalendarDays,
  Loader2,
} from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { getDriverProfileApi } from "@/api/driverService";

function InfoRow({ icon, label, value }) {
  return (
    <div className="d-flex align-items-center gap-3 py-3 border-bottom">
      <div
        className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
        style={{ width: 42, height: 42 }}
      >
        {icon}
      </div>

      <div className="flex-grow-1 overflow-hidden">
        <div className="small text-secondary">{label}</div>
        <div className="fw-semibold text-truncate">{value || "-"}</div>
      </div>

      <ChevronRight size={20} className="text-secondary flex-shrink-0" />
    </div>
  );
}

function MenuRow({ icon, title, description, danger = false }) {
  return (
    <button className="btn w-100 text-start bg-white d-flex align-items-center gap-3 py-3 border-bottom">
      <div
        className={`rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 ${
          danger ? "bg-danger-subtle text-danger" : "bg-primary-subtle text-primary"
        }`}
        style={{ width: 42, height: 42 }}
      >
        {icon}
      </div>

      <div className="flex-grow-1 overflow-hidden">
        <div className={`fw-bold ${danger ? "text-danger" : "text-dark"}`}>{title}</div>
        {description && <div className="small text-secondary text-truncate">{description}</div>}
      </div>

      <ChevronRight className={danger ? "text-danger" : "text-secondary"} />
    </button>
  );
}

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default function ProfileDriverPage() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await getDriverProfileApi();

      if (res.success) {
        setProfile(res.data);
      }
    } catch (err) {
      setError(err.message || "Gagal mengambil profil driver.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile();
  }, []);

  const initials = useMemo(() => getInitials(profile?.name || profile?.fullname), [profile]);

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Akun Driver</p>
            <h1 className="h2 fw-bold mb-1">Profil Driver</h1>
            <p className="text-secondary mb-0">Kelola akun dan akses tugas driver.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              3
            </span>
          </button>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center align-items-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="alert alert-danger rounded-4 small fw-semibold text-center py-4 mb-0">
            {error}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={fetchProfile}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="row g-3 g-xl-4">
            <div className="col-12 col-xl-4">
              <section className="bg-white border rounded-4 overflow-hidden shadow-sm h-100">
                <div
                  className="p-4 text-white"
                  style={{
                    background: "linear-gradient(135deg, #1D72B8, #075BD8)",
                  }}
                >
                  <div className="d-flex flex-column flex-sm-row flex-xl-column flex-xxl-row align-items-center align-items-sm-start align-items-xl-center align-items-xxl-start gap-3 text-center text-sm-start text-xl-center text-xxl-start">
                    <div
                      className="rounded-circle bg-white d-flex align-items-center justify-content-center text-primary fw-bold flex-shrink-0"
                      style={{ width: 88, height: 88, fontSize: 28 }}
                    >
                      {initials || "DR"}
                    </div>

                    <div className="flex-grow-1 overflow-hidden">
                      <div className="fs-4 fw-bold text-truncate">{profile?.name}</div>
                      <div className="text-white-50 text-truncate">{profile?.email}</div>
                      <span className="badge bg-success rounded-pill mt-2">{profile?.status}</span>
                    </div>
                  </div>
                </div>

                <div className="row text-center py-3 g-0">
                  <div className="col border-end">
                    <ClipboardCheck className="text-primary mb-2" />
                    <div className="fs-3 fw-bold">{profile?.completed || 0}</div>
                    <div className="small text-secondary">Total</div>
                  </div>
                  <div className="col border-end">
                    <Truck className="text-warning mb-2" />
                    <div className="fs-3 fw-bold">{profile?.in_progress || 0}</div>
                    <div className="small text-secondary">Tugas</div>
                  </div>
                  <div className="col">
                    <CalendarDays className="text-success mb-2" />
                    <div className="fs-3 fw-bold">{profile?.monthly_done || 0}</div>
                    <div className="small text-secondary">Selesai</div>
                  </div>
                </div>
              </section>
            </div>

            <div className="col-12 col-xl-8 d-flex flex-column gap-3">
              <section>
                <h2 className="h5 fw-bold mb-3">Informasi Akun</h2>

                <div className="bg-white border rounded-4 px-3 shadow-sm">
                  <InfoRow
                    icon={<UserRound size={22} />}
                    label="Nama Lengkap"
                    value={profile?.fullname || profile?.name}
                  />
                  <InfoRow icon={<Mail size={22} />} label="Email" value={profile?.email} />
                  <InfoRow
                    icon={<Phone size={22} />}
                    label="Nomor Telepon"
                    value={profile?.phone}
                  />
                  <InfoRow icon={<ShieldCheck size={22} />} label="Role" value={profile?.role} />
                </div>
              </section>

              <div className="row g-3">
                <div className="col-12 col-lg-6">
                  <h2 className="h5 fw-bold mb-3">Keamanan</h2>

                  <div className="bg-white border rounded-4 px-3 shadow-sm h-100">
                    <MenuRow
                      icon={<LockKeyhole size={22} />}
                      title="Ubah Kata Sandi"
                      description="Perbarui kata sandi akun kamu"
                    />
                  </div>
                </div>

                <div className="col-12 col-lg-6">
                  <h2 className="h5 fw-bold mb-3">Bantuan & Lainnya</h2>

                  <div className="bg-white border rounded-4 px-3 shadow-sm h-100">
                    <MenuRow
                      icon={<Headphones size={22} />}
                      title="Hubungi Admin"
                      description="Ada masalah? Hubungi admin"
                    />
                    <MenuRow
                      icon={<Info size={22} />}
                      title="Tentang SPID"
                      description="Versi 1.0.0"
                    />
                  </div>
                </div>
              </div>

              <section className="bg-white border border-danger rounded-4 px-3 shadow-sm">
                <MenuRow
                  icon={<LogOut size={22} />}
                  title="Keluar dari Akun"
                  description="Keluar dari sesi driver saat ini"
                  danger
                />
              </section>
            </div>
          </div>
        )}
      </div>
    </DriverMobileLayout>
  );
}

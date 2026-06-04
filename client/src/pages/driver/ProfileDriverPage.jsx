import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Headphones,
  Info,
  Loader2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { useDriverHistoryQuery, useDriverProfileQuery } from "@/hooks/queries/useDriverQueries";
import useAuthStore from "@/stores/authStore";
import {
  formatDate,
  formatLocation,
  getApiErrorMessage,
  getInitials,
} from "@/lib/utils/driverMapper";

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

function MenuRow({ icon, title, description, danger = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn w-100 text-start bg-white d-flex align-items-center gap-3 py-3 border-bottom"
    >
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

export default function ProfileDriverPage() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const { data: profile, isLoading, isError, error, refetch } = useDriverProfileQuery();

  const { data: histories = [] } = useDriverHistoryQuery();

  const initials = useMemo(() => getInitials(profile?.fullname), [profile?.fullname]);

  const profileStats = useMemo(() => {
    const completedCount = histories.filter((item) => item.status === "Selesai").length;

    const issueCount = histories.filter((item) =>
      ["Gagal", "Dibatalkan"].includes(item.status),
    ).length;

    return [
      {
        label: "Selesai",
        value: completedCount,
        icon: <ClipboardCheck size={22} />,
        className: "bg-success-subtle text-success",
      },
      {
        label: "Riwayat",
        value: histories.length,
        icon: <Truck size={22} />,
        className: "bg-primary-subtle text-primary",
      },
      {
        label: "Masalah",
        value: issueCount,
        icon: <ShieldCheck size={22} />,
        className: "bg-warning-subtle text-warning-emphasis",
      },
    ];
  }, [histories]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
          <div>
            <p className="text-uppercase small fw-semibold text-primary mb-1">Akun Driver</p>
            <h1 className="h2 fw-bold mb-1">Profil Driver</h1>
            <p className="text-secondary mb-0">Informasi akun dan riwayat driver.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm d-none d-lg-inline-flex align-items-center justify-content-center flex-shrink-0"
            style={{ width: 48, height: 48 }}
          >
            <Bell size={22} />
          </button>
        </header>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : isError ? (
          <div className="alert alert-danger rounded-4 text-center">
            {getApiErrorMessage(error, "Gagal mengambil profil driver.")}

            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="row g-3 g-xl-4">
            <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column gap-3">
              <section className="bg-white border rounded-4 p-4 shadow-sm text-center">
                <div
                  className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold mb-3"
                  style={{ width: 92, height: 92, fontSize: 30 }}
                >
                  {initials || <UserRound size={42} />}
                </div>

                <h2 className="h4 fw-bold mb-1">{profile.fullname}</h2>
                <div className="text-secondary mb-3">{profile.email}</div>

                <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-2">
                  {profile.role}
                </span>
              </section>

              <div className="row row-cols-3 g-2 g-md-3">
                {profileStats.map((item) => (
                  <div key={item.label} className="col">
                    <div className="bg-white border rounded-4 p-3 shadow-sm text-center h-100">
                      <div
                        className={`rounded-4 d-inline-flex align-items-center justify-content-center mb-2 ${item.className}`}
                        style={{ width: 42, height: 42 }}
                      >
                        {item.icon}
                      </div>

                      <div className="fs-3 fw-bold lh-sm">{item.value}</div>
                      <div className="small text-secondary">{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              <section className="bg-white border rounded-4 px-3 shadow-sm">
                <InfoRow icon={<Mail size={20} />} label="Email" value={profile.email} />
                <InfoRow icon={<Phone size={20} />} label="Telepon" value={profile.phone} />

                <InfoRow
                  icon={<ShieldCheck size={20} />}
                  label="Posisi"
                  value={profile.position?.name || "Driver"}
                />

                <InfoRow
                  icon={<Truck size={20} />}
                  label="Divisi"
                  value={profile.position?.division?.name || "-"}
                />

                <InfoRow
                  icon={<CalendarDays size={20} />}
                  label="Bergabung"
                  value={formatDate(profile.createdAt)}
                />

                <InfoRow
                  icon={<UserRound size={20} />}
                  label="Lokasi Default"
                  value={formatLocation(profile.defaultLocation)}
                />
              </section>
            </div>

            <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column gap-3">
              <section className="bg-white border rounded-4 px-3 shadow-sm">
                <MenuRow
                  icon={<Headphones size={22} />}
                  title="Hubungi Admin"
                  description="Jika ada kendala tugas atau scan"
                />

                <MenuRow icon={<Info size={22} />} title="Tentang SPID" description="Versi 1.0.0" />
              </section>

              <section className="bg-white border border-danger rounded-4 px-3 shadow-sm">
                <MenuRow
                  icon={<LogOut size={22} />}
                  title="Keluar dari Akun"
                  description="Keluar dari sesi driver saat ini"
                  danger
                  onClick={handleLogout}
                />
              </section>
            </aside>
          </div>
        )}
      </div>
    </DriverMobileLayout>
  );
}

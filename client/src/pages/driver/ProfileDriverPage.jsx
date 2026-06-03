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
} from "lucide-react";
import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import { driverProfile } from "@/data/driverDummyData";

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
        <div className="fw-semibold text-truncate">{value}</div>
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

export default function ProfileDriverPage() {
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
                    DB
                  </div>

                  <div className="flex-grow-1 overflow-hidden">
                    <div className="fs-4 fw-bold text-truncate">{driverProfile.name}</div>
                    <div className="text-white-50 text-truncate">{driverProfile.email}</div>
                    <span className="badge bg-success rounded-pill mt-2">
                      {driverProfile.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="row text-center py-3 g-0">
                <div className="col border-end">
                  <ClipboardCheck className="text-primary mb-2" />
                  <div className="fs-3 fw-bold">{driverProfile.completed}</div>
                  <div className="small text-secondary">Total</div>
                </div>
                <div className="col border-end">
                  <Truck className="text-warning mb-2" />
                  <div className="fs-3 fw-bold">{driverProfile.inProgress}</div>
                  <div className="small text-secondary">Tugas</div>
                </div>
                <div className="col">
                  <CalendarDays className="text-success mb-2" />
                  <div className="fs-3 fw-bold">{driverProfile.monthlyDone}</div>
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
                  value={driverProfile.name}
                />
                <InfoRow icon={<Mail size={22} />} label="Email" value={driverProfile.email} />
                <InfoRow
                  icon={<Phone size={22} />}
                  label="Nomor Telepon"
                  value={driverProfile.phone}
                />
                <InfoRow icon={<ShieldCheck size={22} />} label="Role" value={driverProfile.role} />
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
      </div>
    </DriverMobileLayout>
  );
}

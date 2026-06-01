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
import UserMobileLayout from "@/layouts/UserMobileLayout";
import { userProfile } from "@/data/userDummyData";

function ProfileMenuItem({ icon, title, description, danger = false, withBorder = true }) {
  const Icon = icon;

  return (
    <button
      type="button"
      className={`btn w-100 text-start bg-white d-flex align-items-center gap-3 px-3 py-3 ${
        withBorder ? "border-bottom" : ""
      }`}
    >
      <div
        className={`d-flex align-items-center justify-content-center ${
          danger ? "text-danger" : "text-secondary"
        }`}
        style={{ width: 38 }}
      >
        <Icon size={28} />
      </div>

      <div className="flex-grow-1">
        <div className={`fw-bold ${danger ? "text-danger" : "text-dark"}`}>{title}</div>
        <div className="text-secondary small">{description}</div>
      </div>

      <ChevronRight className="text-secondary" />
    </button>
  );
}

function AccountInfoRow({ icon, label, value, withBorder = true }) {
  const Icon = icon;

  return (
    <div
      className={`d-flex align-items-center gap-3 px-3 py-3 ${withBorder ? "border-bottom" : ""}`}
    >
      <div
        className="d-flex align-items-center justify-content-center text-secondary"
        style={{ width: 38 }}
      >
        <Icon size={28} />
      </div>

      <div>
        <div className="text-secondary small">{label}</div>
        <div className="fw-medium fs-5">{value}</div>
      </div>
    </div>
  );
}

export default function ProfileUserPage() {
  return (
    <UserMobileLayout>
      <div className="px-3 pt-4 pb-3">
        <header className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h1 className="h3 fw-bold mb-2">Profil Saya</h1>
            <p className="text-secondary mb-0">Kelola informasi akun kamu.</p>
          </div>

          <button
            type="button"
            className="btn btn-light border rounded-4 position-relative shadow-sm"
            style={{ width: 52, height: 52 }}
          >
            <Bell size={24} />
            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
              2
            </span>
          </button>
        </header>

        <section className="bg-white border rounded-4 p-3 shadow-sm mb-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
              style={{ width: 92, height: 92, fontSize: 34 }}
            >
              BF
            </div>

            <div className="flex-grow-1">
              <div className="fw-bold fs-4">{userProfile.name}</div>
              <div className="text-secondary">{userProfile.email}</div>
              <span className="badge bg-primary-subtle text-primary rounded-pill mt-2 px-3 py-2">
                {userProfile.role}
              </span>
            </div>

            <ChevronRight className="text-secondary" />
          </div>
        </section>

        <section className="mb-4">
          <h2 className="h4 fw-bold mb-3">Informasi Akun</h2>

          <div className="bg-white border rounded-4 overflow-hidden shadow-sm">
            <AccountInfoRow icon={UserRound} label="Nama Lengkap" value={userProfile.name} />
            <AccountInfoRow icon={Mail} label="Email" value={userProfile.email} />
            <AccountInfoRow icon={Phone} label="Nomor Telepon" value={userProfile.phone} />
            <AccountInfoRow
              icon={ShieldCheck}
              label="Role"
              value={userProfile.role}
              withBorder={false}
            />
          </div>
        </section>

        <section className="mb-4">
          <h2 className="h4 fw-bold mb-3">Keamanan</h2>

          <div className="bg-white border rounded-4 overflow-hidden shadow-sm">
            <ProfileMenuItem
              icon={LockKeyhole}
              title="Ubah Kata Sandi"
              description="Perbarui kata sandi akun kamu"
              withBorder={false}
            />
          </div>
        </section>

        <section className="mb-4">
          <h2 className="h4 fw-bold mb-3">Bantuan</h2>

          <div className="bg-white border rounded-4 overflow-hidden shadow-sm">
            <ProfileMenuItem
              icon={Headphones}
              title="Hubungi Admin"
              description="Butuh bantuan? Hubungi admin"
            />

            <ProfileMenuItem
              icon={Info}
              title="Tentang SPID"
              description="Informasi tentang aplikasi SPID"
              withBorder={false}
            />
          </div>
        </section>

        <section
          className="bg-white border border-danger-subtle rounded-4 overflow-hidden shadow-sm"
          style={{ backgroundColor: "#FFF7F7" }}
        >
          <ProfileMenuItem
            icon={LogOut}
            title="Keluar dari Akun"
            description="Keluar dari akun dan kembali ke halaman login"
            danger
            withBorder={false}
          />
        </section>
      </div>
    </UserMobileLayout>
  );
}

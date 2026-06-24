import {
  BadgeCheck,
  Building2,
  CalendarDays,
  IdCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { useMyProfileQuery } from "../hooks/useUserQueries";

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getRoleLabel(role) {
  const map = {
    user: "User",
    driver: "Driver",
    pic: "PIC",
    super_admin: "Super Admin",
  };

  return map[role] || role || "-";
}

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "1.02rem",
          }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="body-font mb-0"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.62,
              fontSize: "0.8rem",
            }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="tracking-row d-flex align-items-start gap-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={16} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div className="tracking-code mb-1">{label}</div>
        <div
          className="body-font"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.84rem",
            wordBreak: "break-word",
          }}
        >
          {value || "-"}
        </div>
      </div>
    </div>
  );
}

export default function MyProfile() {
  const { data: response, isLoading, isError } = useMyProfileQuery();

  if (isLoading) {
    return (
      <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
        <div className="min-vh-100 d-flex align-items-center justify-content-center">
          <p className="body-font" style={{ color: "var(--airmail-ink)" }}>
            Memuat profil...
          </p>
        </div>
      </MainLayout>
    );
  }

  if (isError || !response?.data) {
    return (
      <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
        <div className="min-vh-100 d-flex align-items-center justify-content-center">
          <p className="body-font text-danger">Gagal memuat data profil.</p>
        </div>
      </MainLayout>
    );
  }

  const profile = response.data;

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p
                className="body-font mb-1"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.65,
                  fontSize: "0.8rem",
                }}
              >
                Informasi akun Anda
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{
                  color: "var(--airmail-ink)",
                  fontSize: "1.35rem",
                }}
              >
                My Profile
              </h1>
            </div>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-3">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0 header-font fw-bold"
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 12,
                    backgroundColor: "var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    fontSize: "1.25rem",
                  }}
                >
                  {profile.name
                    .split(" ")
                    .slice(0, 2)
                    .map((item) => item[0])
                    .join("")
                    .toUpperCase()}
                </div>

                <div>
                  <div className="tracking-code mb-1">{profile.employee_id}</div>

                  <h2
                    className="header-font fw-bold mb-1"
                    style={{
                      color: "var(--airmail-ink)",
                      fontSize: "1.15rem",
                    }}
                  >
                    {profile.name}
                  </h2>

                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.62,
                      fontSize: "0.84rem",
                    }}
                  >
                    {profile.position} · {getRoleLabel(profile.role)}
                  </p>
                </div>
              </div>

              <span
                className={`status-stamp ${
                  profile.is_active ? "status-stamp--done" : "status-stamp--urgent"
                } align-self-start align-self-md-center`}
              >
                {profile.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <SectionTitle
                    icon={UserRound}
                    title="Detail Akun"
                    description="Data utama profil yang terdaftar pada sistem."
                  />

                  <div className="row g-2">
                    <div className="col-12 col-md-6">
                      <InfoRow icon={IdCard} label="ID KARYAWAN" value={profile.employee_id} />
                    </div>

                    <div className="col-12 col-md-6">
                      <InfoRow icon={UserRound} label="NAMA LENGKAP" value={profile.name} />
                    </div>

                    <div className="col-12 col-md-6">
                      <InfoRow icon={Mail} label="EMAIL" value={profile.email} />
                    </div>

                    <div className="col-12 col-md-6">
                      <InfoRow icon={Phone} label="NO. HP" value={profile.phone || "-"} />
                    </div>

                    <div className="col-12 col-md-6">
                      <InfoRow icon={ShieldCheck} label="ROLE" value={getRoleLabel(profile.role)} />
                    </div>

                    <div className="col-12 col-md-6">
                      <InfoRow icon={BadgeCheck} label="POSISI" value={profile.position} />
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={MapPin}
                    title="Lokasi Default"
                    description="Lokasi utama yang melekat pada akun ini."
                  />

                  <div
                    style={{
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 8,
                      padding: "1rem",
                      backgroundColor: "rgba(234, 241, 251, 0.35)",
                    }}
                  >
                    <div className="d-flex align-items-start gap-3">
                      <div
                        className="d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 8,
                          backgroundColor: "var(--airmail-white)",
                          color: "var(--airmail-ink)",
                          border: "1px solid var(--airmail-pale)",
                        }}
                      >
                        <Building2 size={19} />
                      </div>

                      <div>
                        <div className="tracking-code mb-1">
                          {profile.defaultLocation?.code || "-"}
                        </div>

                        <h3
                          className="header-font fw-bold mb-1"
                          style={{
                            color: "var(--airmail-ink)",
                            fontSize: "1rem",
                          }}
                        >
                          {profile.defaultLocation?.name || "-"}
                        </h3>

                        <p
                          className="body-font mb-0"
                          style={{
                            color: "var(--airmail-ink)",
                            opacity: 0.62,
                            fontSize: "0.8rem",
                            lineHeight: 1.55,
                          }}
                        >
                          {profile.defaultLocation?.address || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                </SoftCard>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <SectionTitle
                    icon={ShieldCheck}
                    title="Ringkasan Profil"
                    description="Status singkat akun Anda."
                  />

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">STATUS</div>
                        <div
                          className="body-font"
                          style={{
                            color: "var(--airmail-ink)",
                            fontSize: "0.84rem",
                          }}
                        >
                          Akun sistem
                        </div>
                      </div>

                      <span
                        className={`status-stamp ${
                          profile.is_active ? "status-stamp--done" : "status-stamp--urgent"
                        }`}
                      >
                        {profile.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">ROLE</div>
                      <div
                        className="body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "0.84rem",
                        }}
                      >
                        {getRoleLabel(profile.role)}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">LOKASI DEFAULT</div>
                      <div
                        className="body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "0.84rem",
                        }}
                      >
                        {profile.defaultLocation?.name || "-"}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">DIBUAT</div>
                      <div
                        className="d-flex align-items-center gap-2 body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "0.84rem",
                        }}
                      >
                        <CalendarDays size={14} />
                        {formatDate(profile.created_at)}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code mb-1">DIPERBARUI</div>
                      <div
                        className="d-flex align-items-center gap-2 body-font"
                        style={{
                          color: "var(--airmail-ink)",
                          fontSize: "0.84rem",
                        }}
                      >
                        <CalendarDays size={14} />
                        {formatDate(profile.updated_at)}
                      </div>
                    </div>
                  </div>
                </SoftCard>

                <SoftCard
                  className="mt-3"
                  style={{
                    backgroundColor: "rgba(234, 241, 251, 0.45)",
                  }}
                >
                  <div className="tracking-code mb-2">CATATAN</div>

                  <p
                    className="body-font mb-0"
                    style={{
                      color: "var(--airmail-ink)",
                      opacity: 0.68,
                      fontSize: "0.8rem",
                      lineHeight: 1.55,
                    }}
                  >
                    Perubahan data profil seperti lokasi default, role, atau status akun biasanya
                    dilakukan oleh admin sistem.
                  </p>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

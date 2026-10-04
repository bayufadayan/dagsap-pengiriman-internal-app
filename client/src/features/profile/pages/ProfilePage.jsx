import "./ProfilePage.css";

import {
  Building2,
  CircleAlert,
  IdCard,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";

import PageHeader from "@/components/shared/page-header/PageHeader";

import { getMyProfile } from "../api/profileApi";
import ProfileDetailItem from "../components/ProfileDetailItem";
import ProfileLoadingSkeleton from "../components/ProfileLoadingSkeleton";

function getInitials(name) {
  if (!name) {
    return "--";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getRoleLabel(role) {
  const labels = {
    user: "User",
    pic: "PIC",
    driver: "Driver",
    courier: "Kurir",
    super_admin: "Super Admin",
  };

  return labels[role] ?? role ?? "-";
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function loadProfile() {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const data = await getMyProfile();

        if (!isCancelled) {
          setProfile(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(error.response?.data?.message ?? "Profil gagal dimuat.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [retryCount]);

  function handleRetry() {
    setRetryCount((current) => current + 1);
  }

  return (
    <div className="profile-page">
      <PageHeader
        title="Profil Saya"
        description="Informasi akun dan identitas Anda di sistem."
        breadcrumbs={[
          {
            label: "Dashboard",
            to: "/dashboard",
          },
          {
            label: "Profil Saya",
          },
        ]}
      />

      {isLoading ? (
        <ProfileLoadingSkeleton />
      ) : errorMessage ? (
        <div className="profile-page__error" role="alert">
          <span className="profile-page__error-icon" aria-hidden="true">
            <CircleAlert size={22} />
          </span>

          <div>
            <strong>Profil tidak dapat dimuat</strong>
            <span>{errorMessage}</span>
          </div>

          <button type="button" onClick={handleRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      ) : (
        <>
          <section className="profile-page__identity">
            <div className="profile-page__avatar" aria-hidden="true">
              {getInitials(profile?.name)}
            </div>

            <div className="profile-page__identity-copy">
              <span>Profil Pengguna</span>

              <h2>{profile?.name || "-"}</h2>

              <p>{profile?.position || "Posisi belum tersedia"}</p>

              <div className="profile-page__identity-meta">
                <span>
                  <IdCard size={14} aria-hidden="true" />
                  {profile?.employee_id || "-"}
                </span>

                <span>
                  <ShieldCheck size={14} aria-hidden="true" />
                  {getRoleLabel(profile?.primary_role)}
                </span>
              </div>
            </div>
          </section>

          <div className="profile-page__content">
            <section className="profile-page__card">
              <header className="profile-page__section-header">
                <span aria-hidden="true">
                  <UserRound size={18} />
                </span>

                <div>
                  <h2>Detail Akun</h2>
                  <p>Informasi personal dan data akun Anda.</p>
                </div>
              </header>

              <div className="profile-page__detail-grid">
                <ProfileDetailItem icon={IdCard} label="ID Karyawan" value={profile?.employee_id} />
                <ProfileDetailItem icon={Mail} label="Email" value={profile?.email} />
                <ProfileDetailItem icon={Phone} label="No. HP" value={profile?.phone} />
                <ProfileDetailItem icon={UserRound} label="Posisi" value={profile?.position} />
              </div>
            </section>

            <section className="profile-page__card">
              <header className="profile-page__section-header">
                <span aria-hidden="true">
                  <ShieldCheck size={18} />
                </span>

                <div>
                  <h2>Role Akses</h2>
                  <p>Role yang diberikan kepada akun Anda.</p>
                </div>
              </header>

              <div className="profile-page__roles">
                {(profile?.roles ?? []).map((role) => (
                  <span
                    key={role}
                    className={
                      role === profile?.primary_role
                        ? "profile-page__role profile-page__role--primary"
                        : "profile-page__role"
                    }
                  >
                    {getRoleLabel(role)}

                    {role === profile?.primary_role && <small>Utama</small>}
                  </span>
                ))}
              </div>
            </section>

            <section className="profile-page__card profile-page__location-card">
              <header className="profile-page__section-header">
                <span aria-hidden="true">
                  <MapPin size={18} />
                </span>

                <div>
                  <h2>Lokasi Default</h2>
                  <p>Lokasi utama yang terhubung dengan akun Anda.</p>
                </div>
              </header>

              {profile?.location ? (
                <div className="profile-page__location">
                  <span className="profile-page__location-icon" aria-hidden="true">
                    <Building2 size={24} />
                  </span>

                  <div>
                    <span>{profile.location.code || "Lokasi"}</span>
                    <strong>{profile.location.name || "-"}</strong>
                  </div>
                </div>
              ) : (
                <div className="profile-page__location-empty">Lokasi default belum ditentukan.</div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

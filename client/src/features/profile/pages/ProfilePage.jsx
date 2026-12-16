import "./ProfilePage.css";

import {
  BookOpen,
  Building2,
  CircleAlert,
  ExternalLink,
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
import { getRoleLabel } from "@/lib/constants/mappingLabels";
import { RESOURCE_LINKS } from "@/lib/constants/resourceLinks";
import getInitials from "@/utils/getInitials";

import { getMyProfile } from "../api/profileApi";
import ProfileDetailItem from "../components/ProfileDetailItem";
import ProfileLoadingSkeleton from "../components/ProfileLoadingSkeleton";
import ProfileSignatureCard from "../components/ProfileSignatureCard";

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

            <ProfileSignatureCard
              signatureUrl={profile?.signature_url}
              onSaved={(signatureUrl) =>
                setProfile((current) => ({ ...current, signature_url: signatureUrl }))
              }
            />
          </div>
        </>
      )}
      <section
        className="profile-page__card profile-page__resources"
        aria-labelledby="profile-resources-heading"
      >
        <header className="profile-page__section-header">
          <span aria-hidden="true">
            <BookOpen size={18} />
          </span>
          <h2 id="profile-resources-heading">Panduan dan unduhan</h2>
        </header>
        <ul className="profile-page__resource-list">
          {Object.values(RESOURCE_LINKS).map(({ label, url }) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <span>{label}</span>
                <ExternalLink size={16} aria-label="Buka di tab baru" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

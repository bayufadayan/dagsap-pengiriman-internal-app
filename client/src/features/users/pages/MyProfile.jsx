import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Edit3,
  IdCard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RefreshCcw,
  Save,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import axiosInstance, { axiosPublic } from "@/lib/api/axiosInstance";
import useAuthStore from "@/stores/authStore";

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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

function safeText(value, fallback = "-") {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
}

function getInitials(name) {
  if (!name) return "--";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();
}

function getApiMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  const apiData = error?.response?.data?.data;
  const apiMessage = error?.response?.data?.message;

  if (Array.isArray(apiData) && apiData.length > 0) {
    return apiData.map((item) => item.message).join(" ");
  }

  return apiMessage || error?.message || fallback;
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
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>

        {description && (
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <label
      className="body-font fw-semibold mb-1"
      style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
    >
      {children}
    </label>
  );
}

function TextInput({ style, ...props }) {
  return (
    <input
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 44,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        ...style,
      }}
    />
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
          {safeText(value)}
        </div>
      </div>
    </div>
  );
}

function ToastMessage({ message, type = "error", onClose }) {
  if (!message) return null;

  const isError = type === "error";

  return (
    <div
      className="position-fixed top-0 start-50 translate-middle-x px-3"
      style={{ zIndex: 1080, marginTop: 18, width: "100%", maxWidth: 520 }}
    >
      <div
        className="d-flex align-items-start justify-content-between gap-3 body-font"
        style={{
          border: isError
            ? "1px solid rgba(200, 72, 42, 0.25)"
            : "1px solid rgba(46, 125, 90, 0.22)",
          backgroundColor: isError ? "#fff7f4" : "#f4fbf7",
          color: isError ? "#c8482a" : "#2e7d5a",
          borderRadius: 8,
          padding: "0.75rem 0.9rem",
          boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
          fontSize: "0.84rem",
        }}
      >
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="btn p-0 d-flex align-items-center justify-content-center"
          style={{ color: "inherit", opacity: 0.75 }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <SoftCard>
      <div className="d-flex align-items-center justify-content-center gap-2 py-5">
        <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
        <span
          className="body-font"
          style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
        >
          Memuat profil...
        </span>
      </div>
    </SoftCard>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <SoftCard>
      <div className="text-center py-5">
        <XCircle size={30} color="#c8482a" className="mb-2" />

        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
        >
          Gagal memuat profil
        </h2>

        <p
          className="body-font mb-3"
          style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
        >
          {message || "Silakan coba muat ulang halaman."}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="btn d-inline-flex align-items-center justify-content-center gap-2 fw-semibold"
          style={{
            backgroundColor: "var(--airmail-mid)",
            color: "var(--airmail-white)",
            borderRadius: 6,
            border: "none",
            minHeight: 42,
            padding: "0 1rem",
            fontSize: "0.84rem",
          }}
        >
          <RefreshCcw size={15} />
          Muat Ulang
        </button>
      </div>
    </SoftCard>
  );
}

function EditProfileModal({ profile, isSaving, errorMessage, onClose, onSave }) {
  const [name, setName] = useState(profile?.name || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [localError, setLocalError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setLocalError("Nama wajib diisi.");
      return;
    }

    if (!email.trim()) {
      setLocalError("Email wajib diisi.");
      return;
    }

    if (!email.includes("@")) {
      setLocalError("Format email belum valid.");
      return;
    }

    setLocalError("");
    onSave({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
    });
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
      style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
    >
      <div
        className="bg-white w-100"
        style={{
          maxWidth: 620,
          borderRadius: 10,
          border: "1px solid var(--airmail-pale)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <form onSubmit={handleSubmit} className="p-3 p-md-4">
          <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
            <SectionTitle
              icon={Edit3}
              title="Edit Data Profil"
              description="Ubah data personal yang memang bisa diedit oleh pengguna."
            />

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="btn d-flex align-items-center justify-content-center"
              style={{
                width: 34,
                height: 34,
                borderRadius: 6,
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
              }}
            >
              <X size={16} />
            </button>
          </div>

          {(localError || errorMessage) && (
            <div
              className="body-font mb-3"
              style={{
                color: "#c8482a",
                backgroundColor: "rgba(200, 72, 42, 0.08)",
                border: "1px solid rgba(200, 72, 42, 0.25)",
                borderRadius: 8,
                padding: "0.75rem 1rem",
                fontSize: "0.84rem",
              }}
            >
              {localError || errorMessage}
            </div>
          )}

          <div className="row g-3">
            <div className="col-12">
              <FieldLabel>Nama Lengkap</FieldLabel>
              <TextInput
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nama lengkap"
                disabled={isSaving}
              />
            </div>

            <div className="col-12 col-md-6">
              <FieldLabel>Email</FieldLabel>
              <TextInput
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="email@company.com"
                disabled={isSaving}
              />
            </div>

            <div className="col-12 col-md-6">
              <FieldLabel>No. HP</FieldLabel>
              <TextInput
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="08xxxxxxxxxx"
                disabled={isSaving}
              />
            </div>

            <div className="col-12 col-md-6">
              <FieldLabel>ID Karyawan</FieldLabel>
              <TextInput value={profile?.employee_id || "-"} disabled />
            </div>

            <div className="col-12 col-md-6">
              <FieldLabel>Role</FieldLabel>
              <TextInput value={getRoleLabel(profile?.role)} disabled />
            </div>
          </div>

          <div
            className="body-font mt-3"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.58,
              fontSize: "0.78rem",
              lineHeight: 1.55,
            }}
          >
            Lokasi default, role, status akun, dan posisi operasional tetap mengikuti data sistem.
          </div>

          <div className="d-flex flex-column flex-md-row gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="btn fw-semibold w-100"
              style={{
                border: "1px solid var(--airmail-pale)",
                color: "var(--airmail-ink)",
                borderRadius: 6,
                minHeight: 46,
                opacity: isSaving ? 0.65 : 1,
              }}
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold w-100"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                minHeight: 46,
                opacity: isSaving ? 0.7 : 1,
              }}
            >
              {isSaving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {isSaving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MyProfile() {
  const navigate = useNavigate();
  const updateUser = useAuthStore((state) => state.updateUser);
  const logoutStore = useAuthStore((state) => state.logout);

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [modalError, setModalError] = useState("");
  const [toast, setToast] = useState({ message: "", type: "error" });
  const [isEditOpen, setIsEditOpen] = useState(false);

  const initials = useMemo(() => getInitials(profile?.name), [profile?.name]);

  async function fetchProfile() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await axiosInstance.get("/users/me");
      const profileData = response.data?.data || response.data;

      setProfile(profileData);
      if (profileData) updateUser(profileData);
    } catch (error) {
      setErrorMessage(getApiMessage(error, "Gagal memuat data profil."));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSaveProfile(payload) {
    setIsSaving(true);
    setModalError("");

    try {
      await axiosInstance.patch("/users/me", payload);

      const freshResponse = await axiosInstance.get("/users/me");
      const freshProfile = freshResponse.data?.data || freshResponse.data;

      setProfile(freshProfile);
      updateUser(freshProfile);
      setIsEditOpen(false);
      setToast({ message: "Profil berhasil diperbarui.", type: "success" });
    } catch (error) {
      setModalError(getApiMessage(error, "Gagal menyimpan perubahan profil."));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await axiosPublic.post("/auth/logout");
    } catch {
      // Logout lokal tetap dilakukan supaya user tidak tertahan di sesi frontend.
    } finally {
      logoutStore();
      navigate("/login", { replace: true });
    }
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <ToastMessage
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "error" })}
      />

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
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Informasi akun Anda
              </p>

              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                My Profile
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              disabled={!profile || isLoading}
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
                opacity: !profile || isLoading ? 0.6 : 1,
              }}
            >
              <Edit3 size={16} />
              Edit Data
            </button>
          </div>

          {isLoading && <LoadingState />}

          {!isLoading && errorMessage && (
            <ErrorState message={errorMessage} onRetry={fetchProfile} />
          )}

          {!isLoading && !errorMessage && profile && (
            <>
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
                      {initials}
                    </div>

                    <div>
                      <div className="tracking-code mb-1">{safeText(profile.employee_id)}</div>

                      <h2
                        className="header-font fw-bold mb-1"
                        style={{ color: "var(--airmail-ink)", fontSize: "1.15rem" }}
                      >
                        {safeText(profile.name)}
                      </h2>

                      <p
                        className="body-font mb-0"
                        style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.84rem" }}
                      >
                        {safeText(profile.position)} · {getRoleLabel(profile.role)}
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
                          <InfoRow icon={Phone} label="NO. HP" value={profile.phone} />
                        </div>

                        <div className="col-12 col-md-6">
                          <InfoRow
                            icon={ShieldCheck}
                            label="ROLE"
                            value={getRoleLabel(profile.role)}
                          />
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

                          <div style={{ minWidth: 0 }}>
                            <div className="tracking-code mb-1">
                              {safeText(profile.defaultLocation?.code)}
                            </div>

                            <h3
                              className="header-font fw-bold mb-1"
                              style={{ color: "var(--airmail-ink)", fontSize: "1rem" }}
                            >
                              {safeText(profile.defaultLocation?.name)}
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
                              {safeText(profile.defaultLocation?.address)}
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
                      <div
                        className="airmail-stripe mb-3"
                        style={{ height: 6, borderRadius: 999 }}
                      />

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
                              style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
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
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            {getRoleLabel(profile.role)}
                          </div>
                        </div>

                        <div className="tracking-row">
                          <div className="tracking-code mb-1">LOKASI DEFAULT</div>
                          <div
                            className="body-font"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            {safeText(profile.defaultLocation?.name)}
                          </div>
                        </div>

                        <div className="tracking-row">
                          <div className="tracking-code mb-1">DIBUAT</div>
                          <div
                            className="d-flex align-items-center gap-2 body-font"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            <CalendarDays size={14} />
                            {formatDate(profile.created_at)}
                          </div>
                        </div>

                        <div className="tracking-row">
                          <div className="tracking-code mb-1">DIPERBARUI</div>
                          <div
                            className="d-flex align-items-center gap-2 body-font"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            <CalendarDays size={14} />
                            {formatDate(profile.updated_at)}
                          </div>
                        </div>
                      </div>
                    </SoftCard>

                    <SoftCard className="mt-3">
                      <SectionTitle
                        icon={Edit3}
                        title="Aksi Akun"
                        description="Kelola data personal atau keluar dari sesi."
                      />

                      <div className="d-flex flex-column gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditOpen(true)}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            backgroundColor: "var(--airmail-mid)",
                            color: "var(--airmail-white)",
                            borderRadius: 6,
                            border: "none",
                            minHeight: 46,
                            fontSize: "0.86rem",
                          }}
                        >
                          <Edit3 size={16} />
                          Edit Data
                        </button>

                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="btn d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                          style={{
                            border: "1px solid rgba(200, 72, 42, 0.35)",
                            color: "#c8482a",
                            backgroundColor: "#fff",
                            borderRadius: 6,
                            minHeight: 46,
                            fontSize: "0.86rem",
                            opacity: isLoggingOut ? 0.7 : 1,
                          }}
                        >
                          {isLoggingOut ? (
                            <Loader2 size={16} className="spin" />
                          ) : (
                            <LogOut size={16} />
                          )}
                          {isLoggingOut ? "Keluar..." : "Logout Akun"}
                        </button>
                      </div>
                    </SoftCard>

                    <SoftCard
                      className="mt-3"
                      style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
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
                        Perubahan lokasi default, role, posisi, atau status akun tetap mengikuti
                        pengaturan admin sistem.
                      </p>
                    </SoftCard>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {isEditOpen && profile && (
          <EditProfileModal
            profile={profile}
            isSaving={isSaving}
            errorMessage={modalError}
            onClose={() => {
              if (!isSaving) {
                setIsEditOpen(false);
                setModalError("");
              }
            }}
            onSave={handleSaveProfile}
          />
        )}
      </div>
    </MainLayout>
  );
}

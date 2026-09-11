import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Building2,
  Check,
  Edit3,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  RefreshCcw,
  Save,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";

import Greeting from "@/features/dashboard/components/Greeting";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthMutations";
import { useMyProfileQuery } from "../hooks/useUserQueries";
import MainLayout from "@/layouts/MainLayout";
import axiosInstance from "@/lib/api/axiosInstance";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import { RESOURCE_LINKS } from "@/lib/constants/resourceLinks";
import useAuthStore from "@/stores/authStore";
import styles from "./UserProfilePageV2.module.css";

function resolveProfile(response) {
  return response?.data || response || null;
}

function safeText(value, fallback = "-") {
  return value === null || value === undefined || value === "" ? fallback : value;
}

function getRoleLabel(role) {
  const labels = {
    user: "User",
    driver: "Driver",
    pic: "PIC",
    super_admin: "Super Admin",
  };

  return labels[role] || role || "-";
}

function getInitials(name) {
  if (!name) return "--";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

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

function getApiMessage(error, fallback) {
  const details = error?.response?.data?.data;
  if (Array.isArray(details) && details.length > 0) {
    return (
      details
        .map((item) => item?.message)
        .filter(Boolean)
        .join(" ") || fallback
    );
  }

  return error?.response?.data?.message || error?.message || fallback;
}

function Toast({ toast, onClose }) {
  if (!toast?.message) return null;

  return (
    <div className={`${styles.toast} ${styles[`toast_${toast.type}`]}`} role="status">
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi">
        <X size={15} />
      </button>
    </div>
  );
}

function ModalShell({ title, description, children, onClose, disabled, width = "560px" }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape" && !disabled) onClose();
    }

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [disabled, onClose]);

  return (
    <div
      className={styles.modalViewport}
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && !disabled && onClose()}
    >
      <section className={styles.modalCard} role="dialog" aria-modal="true" style={{ "--modal-width": width }}>
        <header className={styles.modalHeader}>
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button type="button" onClick={onClose} disabled={disabled} aria-label="Tutup modal">
            <X size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function EditProfileModal({ profile, isSaving, apiError, onClose, onSave }) {
  const [name, setName] = useState(profile?.name || "");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [localError, setLocalError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return setLocalError("Nama lengkap wajib diisi.");
    if (!email.trim() || !email.includes("@")) return setLocalError("Masukkan alamat email yang valid.");

    setLocalError("");
    onSave({ name: name.trim(), email: email.trim(), phone: phone.trim() || null });
  }

  return (
    <ModalShell
      title="Edit Data Profil"
      description="Perbarui informasi personal yang dapat Anda kelola."
      onClose={onClose}
      disabled={isSaving}
    >
      <form className={styles.modalBody} onSubmit={submit}>
        {(localError || apiError) && <div className={styles.formError}>{localError || apiError}</div>}

        <div className={styles.formGrid}>
          <Field label="Nama Lengkap">
            <input value={name} onChange={(event) => setName(event.target.value)} disabled={isSaving} />
          </Field>
          <Field label="Email">
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={isSaving} />
          </Field>
          <Field label="No. HP">
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={isSaving}
              placeholder="08xxxxxxxxxx"
            />
          </Field>
        </div>

        <p className={styles.formHint}>Role, posisi, status akun, dan lokasi default dikelola oleh admin.</p>

        <div className={styles.modalActions}>
          <button type="button" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className={styles.primaryButton} disabled={isSaving}>
            {isSaving ? <Loader2 className="spin" size={16} /> : <Save size={16} />}
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function PasswordField({ label, value, visible, onChange, onToggle, disabled, autoComplete }) {
  return (
    <Field label={label}>
      <span className={styles.passwordField}>
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          disabled={disabled}
          autoComplete={autoComplete}
        />
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </Field>
  );
}

function ChangePasswordModal({ isSaving, apiError, onClose, onSave }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visibility, setVisibility] = useState({ old: false, next: false, confirm: false });
  const [localError, setLocalError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!oldPassword) return setLocalError("Password lama wajib diisi.");
    if (!newPassword) return setLocalError("Password baru wajib diisi.");
    if (newPassword !== confirmPassword) return setLocalError("Konfirmasi password baru tidak sama.");

    setLocalError("");
    onSave({ oldPassword, newPassword });
  }

  function toggleVisibility(key) {
    setVisibility((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <ModalShell
      title="Ubah Password"
      description="Gunakan password baru yang kuat dan mudah Anda ingat."
      onClose={onClose}
      disabled={isSaving}
      width="500px"
    >
      <form className={styles.modalBody} onSubmit={submit}>
        {(localError || apiError) && <div className={styles.formError}>{localError || apiError}</div>}

        <div className={styles.formGrid}>
          <PasswordField
            label="Password Lama"
            value={oldPassword}
            visible={visibility.old}
            onChange={(event) => setOldPassword(event.target.value)}
            onToggle={() => toggleVisibility("old")}
            disabled={isSaving}
            autoComplete="current-password"
          />
          <PasswordField
            label="Password Baru"
            value={newPassword}
            visible={visibility.next}
            onChange={(event) => setNewPassword(event.target.value)}
            onToggle={() => toggleVisibility("next")}
            disabled={isSaving}
            autoComplete="new-password"
          />
          <PasswordField
            label="Konfirmasi Password Baru"
            value={confirmPassword}
            visible={visibility.confirm}
            onChange={(event) => setConfirmPassword(event.target.value)}
            onToggle={() => toggleVisibility("confirm")}
            disabled={isSaving}
            autoComplete="new-password"
          />
        </div>

        <div className={styles.modalActions}>
          <button type="button" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button type="submit" className={styles.primaryButton} disabled={isSaving}>
            {isSaving ? <Loader2 className="spin" size={16} /> : <KeyRound size={16} />}
            {isSaving ? "Mengubah..." : "Ubah Password"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function LogoutConfirmation({ isLoading, onClose, onConfirm }) {
  return (
    <ModalShell
      title="Keluar dari akun?"
      description="Anda perlu masuk kembali untuk mengakses sistem."
      onClose={onClose}
      disabled={isLoading}
      width="430px"
    >
      <div className={styles.modalBody}>
        <div className={styles.logoutNotice}>
          <LogOut size={20} />
          <span>Sesi aktif pada perangkat ini akan diakhiri.</span>
        </div>
        <div className={styles.modalActions}>
          <button type="button" onClick={onClose} disabled={isLoading}>
            Batal
          </button>
          <button type="button" className={styles.dangerButton} onClick={onConfirm} disabled={isLoading}>
            {isLoading ? <Loader2 className="spin" size={16} /> : <LogOut size={16} />}
            {isLoading ? "Keluar..." : "Ya, Keluar"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className={styles.detailRow}>
      <span>{label}</span>
      <strong>{safeText(value)}</strong>
    </div>
  );
}

function RoleSwitchModal({ roles, currentRole, isSaving, apiError, onClose, onSave }) {
  const [selectedRole, setSelectedRole] = useState(currentRole);

  return (
    <ModalShell
      title="Ganti Role"
      description="Pilih role yang ingin digunakan untuk melanjutkan pekerjaan."
      onClose={onClose}
      disabled={isSaving}
      width="480px"
    >
      <div className={styles.modalBody}>
        {apiError && <div className={styles.formError}>{apiError}</div>}

        <div className={styles.roleOptionList}>
          {roles.map((role) => {
            const isSelected = selectedRole === role;
            const isCurrent = currentRole === role;

            return (
              <button
                key={role}
                type="button"
                className={isSelected ? styles.roleOptionSelected : ""}
                aria-pressed={isSelected}
                disabled={isSaving}
                onClick={() => setSelectedRole(role)}
              >
                <span>
                  <ShieldCheck size={18} />
                </span>
                <span>
                  <strong>{getRoleLabel(role)}</strong>
                  <small>{isCurrent ? "Sedang digunakan" : "Gunakan role ini"}</small>
                </span>
                <i>{isSelected && <Check size={15} />}</i>
              </button>
            );
          })}
        </div>

        <div className={styles.modalActions}>
          <button type="button" onClick={onClose} disabled={isSaving}>
            Batal
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={isSaving || !selectedRole || selectedRole === currentRole}
            onClick={() => onSave(selectedRole)}
          >
            {isSaving ? <Loader2 className="spin" size={15} /> : <ArrowLeftRight size={15} />}
            {isSaving ? "Memproses..." : "Ganti Role"}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export default function UserProfilePageV2({ navItems = NAV_ITEMS_USER }) {
  const updateProfileStore = useAuthStore((state) => state.updateProfile);
  const authUser = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const profileQuery = useMyProfileQuery({ retry: false });
  const logoutMutation = useLogoutMutation();
  const profile = resolveProfile(profileQuery.data);
  const initials = useMemo(() => getInitials(profile?.name), [profile?.name]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [editError, setEditError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [toast, setToast] = useState(null);
  const activeRole = authUser?.role || profile?.role;
  const assignedRoles = useMemo(
    () => [...new Set([activeRole, ...(authUser?.roles || []), ...(profile?.roles || [])].filter(Boolean))],
    [activeRole, authUser?.roles, profile?.roles],
  );
  const hasMultipleRoles = assignedRoles.length > 1;

  useEffect(() => {
    if (!toast?.message) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function saveProfile(payload) {
    setIsSaving(true);
    setEditError("");

    try {
      await axiosInstance.patch("/users/me", payload);
      const result = await profileQuery.refetch();
      const freshProfile = resolveProfile(result.data);
      if (freshProfile) updateProfileStore(freshProfile);
      setIsEditOpen(false);
      setToast({ type: "success", message: "Profil berhasil diperbarui." });
    } catch (error) {
      setEditError(getApiMessage(error, "Gagal menyimpan perubahan profil."));
    } finally {
      setIsSaving(false);
    }
  }

  async function changePassword(payload) {
    setIsChangingPassword(true);
    setPasswordError("");

    try {
      const response = await axiosInstance.post("/auth/change-password", payload);
      setIsPasswordOpen(false);
      setToast({ type: "success", message: response?.data?.message || "Password berhasil diubah." });
    } catch (error) {
      setPasswordError(getApiMessage(error, "Gagal mengubah password."));
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function switchRole(role) {
    if (!role || role === activeRole) return;

    setIsSwitchingRole(true);
    setRoleError("");

    try {
      const response = await axiosInstance.post("/auth/switch-role", { role });
      const nextAuth = response?.data?.data;

      if (!nextAuth?.accessToken || !nextAuth?.user) {
        throw new Error("Data role baru tidak lengkap.");
      }

      setAuth({ accessToken: nextAuth.accessToken, user: nextAuth.user });
      window.location.href = "/";
    } catch (error) {
      setRoleError(getApiMessage(error, "Gagal mengganti role."));
      setIsSwitchingRole(false);
    }
  }

  return (
    <MainLayout navItems={navItems} greeting={<Greeting />}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <main className={styles.page}>
        <header className={styles.pageHeader}>
          <p>Informasi dan pengaturan akun Anda</p>
          <h1>Profil Saya</h1>
        </header>

        {profileQuery.isPending && (
          <div className={styles.stateCard}>
            <Loader2 className="spin" size={23} />
            <span>Memuat profil...</span>
          </div>
        )}

        {!profileQuery.isPending && profileQuery.error && (
          <div className={`${styles.stateCard} ${styles.errorCard}`} role="alert">
            <XCircle size={25} />
            <strong>Gagal memuat profil</strong>
            <span>{getApiMessage(profileQuery.error, "Silakan coba muat ulang halaman.")}</span>
            <button type="button" onClick={() => profileQuery.refetch()}>
              <RefreshCcw size={15} />
              Muat Ulang
            </button>
          </div>
        )}

        {!profileQuery.isPending && !profileQuery.error && profile && (
          <div className={styles.profileFlow}>
            <section className={styles.identityCard}>
              <div className={styles.identityMain}>
                <div className={styles.avatar}>{initials}</div>
                <div className={styles.identityCopy}>
                  <div className={styles.identityHeading}>
                    <h2>{safeText(profile.name)}</h2>
                    <span className={profile.is_active ? styles.statusActive : styles.statusInactive}>
                      {profile.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                  <p>
                    ID Karyawan: <strong>{safeText(profile.employee_id)}</strong>
                  </p>
                  <p>
                    {safeText(profile.position)} <i>·</i> {getRoleLabel(activeRole)}
                  </p>
                </div>
              </div>

              <div className={styles.identityActions}>
                <button
                  type="button"
                  onClick={() => {
                    setEditError("");
                    setIsEditOpen(true);
                  }}
                >
                  <Edit3 size={15} />
                  Edit Data
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordError("");
                    setIsPasswordOpen(true);
                  }}
                >
                  <KeyRound size={15} />
                  Ubah Password
                </button>
                <button type="button" className={styles.logoutButton} onClick={() => setIsLogoutOpen(true)}>
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            </section>

            <section className={styles.detailCard}>
              <div className={styles.sectionHeading}>
                <UserRound size={17} />
                <h2>Detail Akun</h2>
              </div>
              <div className={styles.detailList}>
                <DetailRow label="ID Karyawan" value={profile.employee_id} />
                <DetailRow label="Email" value={profile.email} />
                <DetailRow label="No. HP" value={profile.phone} />
                <div className={`${styles.detailRow} ${styles.roleDetailRow}`}>
                  <span>Role Aktif</span>
                  <div className={styles.roleDetailControl}>
                    <strong>{getRoleLabel(activeRole)}</strong>
                    {hasMultipleRoles && (
                      <button
                        type="button"
                        onClick={() => {
                          setRoleError("");
                          setIsRoleOpen(true);
                        }}
                      >
                        <ArrowLeftRight size={14} />
                        Ganti Role
                      </button>
                    )}
                  </div>
                </div>
                <DetailRow label="Posisi" value={profile.position} />
              </div>
            </section>

            <section className={styles.locationCard}>
              <div className={styles.sectionHeading}>
                <MapPin size={17} />
                <h2>Lokasi Default</h2>
              </div>
              <div className={styles.locationContent}>
                <span>
                  <Building2 size={20} />
                </span>
                <div>
                  <small>{safeText(profile.defaultLocation?.code, "Lokasi utama")}</small>
                  <strong>{safeText(profile.defaultLocation?.name)}</strong>
                  <p>{safeText(profile.defaultLocation?.address, "Alamat lokasi belum tersedia.")}</p>
                </div>
              </div>
            </section>

            <section className={styles.resourceCard} aria-label="Link Berguna">
              <div className={styles.sectionHeading}>
                <Link2 size={17} />
                <h2>Panduan & Unduhan</h2>
              </div>
              <div className={styles.resourceList}>
                {RESOURCE_LINKS.map(({ label, url }) => (
                  <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                    <span>{label}</span>
                    <ExternalLink size={15} />
                  </a>
                ))}
              </div>
            </section>

            <footer className={styles.technicalMeta}>
              <ShieldCheck size={15} />
              <span>Akun dibuat {formatDate(profile.created_at)}</span>
              <i aria-hidden="true" />
              <span>Terakhir diperbarui {formatDate(profile.updated_at)}</span>
              <p>Lokasi, role, posisi, dan status akun mengikuti pengaturan admin sistem.</p>
              <p className={styles.appVersion}>Versi {import.meta.env.VITE_APP_RELEASE || "-"}</p>
            </footer>
          </div>
        )}
      </main>

      {isEditOpen && profile && (
        <EditProfileModal
          profile={profile}
          isSaving={isSaving}
          apiError={editError}
          onClose={() => !isSaving && setIsEditOpen(false)}
          onSave={saveProfile}
        />
      )}

      {isPasswordOpen && (
        <ChangePasswordModal
          isSaving={isChangingPassword}
          apiError={passwordError}
          onClose={() => !isChangingPassword && setIsPasswordOpen(false)}
          onSave={changePassword}
        />
      )}

      {isRoleOpen && hasMultipleRoles && (
        <RoleSwitchModal
          roles={assignedRoles}
          currentRole={activeRole}
          isSaving={isSwitchingRole}
          apiError={roleError}
          onClose={() => !isSwitchingRole && setIsRoleOpen(false)}
          onSave={switchRole}
        />
      )}

      {isLogoutOpen && (
        <LogoutConfirmation
          isLoading={logoutMutation.isPending}
          onClose={() => !logoutMutation.isPending && setIsLogoutOpen(false)}
          onConfirm={() => logoutMutation.mutate()}
        />
      )}
    </MainLayout>
  );
}

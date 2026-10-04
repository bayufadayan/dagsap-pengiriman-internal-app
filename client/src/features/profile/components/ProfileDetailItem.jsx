export default function ProfileDetailItem({ icon: Icon, label, value }) {
  return (
    <div className="profile-page__detail-item">
      <span className="profile-page__detail-icon" aria-hidden="true">
        <Icon size={18} />
      </span>

      <div>
        <span>{label}</span>
        <strong>{value || "-"}</strong>
      </div>
    </div>
  );
}

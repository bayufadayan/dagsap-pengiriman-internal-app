export default function StatusStamp({ label, variant = "pending" }) {
  return <span className={`status-stamp status-stamp--${variant}`}>{label}</span>;
}

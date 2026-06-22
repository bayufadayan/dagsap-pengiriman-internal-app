/**
 * StatusStamp — badge status kecil bergaya cap pos (bukan pill rounded),
 * dipakai di list shipment, box, komplain, dst.
 *
 * variant menentukan warna: "transit" (biru), "done" (hijau),
 * "pending" (abu), "urgent" (merah-oranye).
 */
export default function StatusStamp({ label, variant = "pending" }) {
  return <span className={`status-stamp status-stamp--${variant}`}>{label}</span>;
}

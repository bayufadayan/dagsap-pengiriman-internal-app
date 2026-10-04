const defaultFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const detailFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export default function formatCreatedAt(createdAt, { detail = false } = {}) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return "Waktu dibuat belum tersedia";
  }

  if (detail) {
    return `${detailFormatter.format(date)} WIB`;
  }

  return `${defaultFormatter.format(date)} WIB`;
}

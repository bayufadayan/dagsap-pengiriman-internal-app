const timeZone = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone,
});

const detailDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone,
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone,
});

export default function formatDateTime(dateTime, { type = "datetime", detail = false } = {}) {
  if (!dateTime) return "Waktu belum tersedia";

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return "Waktu tidak valid";

  const formatter = detail ? detailDateFormatter : dateFormatter;

  const dateText = formatter.format(date);
  const timeText = `${timeFormatter.format(date)} WIB`;

  if (type === "date") return dateText;
  if (type === "time") return timeText;

  return `${dateText}, ${timeText}`;
}

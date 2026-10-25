export function readHistoryQuery(search, kind) {
  const number = (key, fallback, max) => {
    const value = Number(search.get(key));
    return Number.isInteger(value) && value > 0 && value <= max ? value : fallback;
  };
  const validDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return "";
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? "" : value;
  };
  let date_from = validDate(search.get("date_from"));
  let date_to = validDate(search.get("date_to"));
  if (date_from && date_to && date_from > date_to) {
    date_from = "";
    date_to = "";
  }
  const query = {
    q: (search.get("q") ?? "").trim().slice(0, 120),
    limit: number("limit", 10, 100),
  };
  if (date_from) query.date_from = date_from;
  if (date_to) query.date_to = date_to;
  if (kind === "boxes") {
    query.outgoing_page = number("outgoing_page", 1, 1000000);
    query.incoming_page = number("incoming_page", 1, 1000000);
  } else {
    query.page = number("page", 1, 1000000);
    if (kind === "trips") query.type = "standard";
  }
  return query;
}

export function getWibDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function groupCourierHistory(rows, now = new Date()) {
  const today = getWibDate(now);
  const yesterday = getWibDate(new Date(new Date(`${today}T00:00:00+07:00`).getTime() - 86400000));
  const groups = new Map();
  for (const row of rows) {
    const date = getWibDate(row.delivered_at);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(row);
  }
  return [...groups].map(([date, activities]) => ({
    date,
    rows: activities,
    isToday: date === today,
    label: !date
      ? "Tanggal penyerahan tidak tersedia"
      : `${date === today ? "Hari ini · " : date === yesterday ? "Kemarin · " : ""}${new Intl.DateTimeFormat(
          "id-ID",
          {
            timeZone: "Asia/Jakarta",
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        ).format(new Date(`${date}T00:00:00+07:00`))}`,
  }));
}

export function resolveHistoryMediaUrl(value, apiBaseUrl, origin) {
  if (!value || typeof value !== "string") return "";
  try {
    const base = new URL(apiBaseUrl || "/api", origin);
    const url = new URL(value, `${base.origin}/`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

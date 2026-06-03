export function formatDateTime(isoString, fallback = "-") {
  if (!isoString) return fallback;

  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(isoString, fallback = "-") {
  if (!isoString) return fallback;

  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

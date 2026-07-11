export function formatDate(value) {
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

export function fallbackText(value, fallback = "-") {
    if (value === null || value === undefined || value === "") return fallback;
    return value;
}

export function escapeHtml(value) {
    return String(fallbackText(value, ""))
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

export function safeText(value, fallback = "-") {
    if (value === null || value === undefined || value === "") return fallback;
    return value;
}

export function getErrorMessage(error, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
    return error?.response?.data?.message || error?.message || fallback;
}
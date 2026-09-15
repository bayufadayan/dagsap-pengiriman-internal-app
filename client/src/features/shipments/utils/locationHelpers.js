import { fallbackText } from "@/utils/formatters";

export function normalizeLocation(location) {
    if (!location) return null;
    if (typeof location === "string") return { name: location };
    return location;
}

export function getLocationName(location) {
    const normalizedLocation = normalizeLocation(location);
    return fallbackText(normalizedLocation?.name);
}

export function getLocationSubtitle(location) {
    const normalizedLocation = normalizeLocation(location);
    const codeAndType = [normalizedLocation?.code, normalizedLocation?.type]
        .filter(Boolean)
        .join(" - ");

    return codeAndType || normalizedLocation?.address || "Tidak ada detail lokasi";
}


export function getApiOrigin() {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;
    return baseUrl.replace(/\/api\/?$/i, "").replace(/\/$/, "");
}

export function resolveAssetUrl(url) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;

    const baseUrl = getApiOrigin();

    try {
        return new URL(url.startsWith("/") ? url : `/${url}`, baseUrl).href;
    } catch {
        return url;
    }
}

export async function downloadFileFromUrl(url, filename) {
    if (!url) return;

    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const anchor = document.createElement("a");
        anchor.href = objectUrl;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);

        URL.revokeObjectURL(objectUrl);
    } catch {
        window.open(url, "_blank", "noopener,noreferrer");
    }
}

export function resolveShipmentResponse(response) {
    if (!response) return null;
    if (response?.data?.id) return response.data;
    if (response?.id) return response;
    return response?.data || null;
}
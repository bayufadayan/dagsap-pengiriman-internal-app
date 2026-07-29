import { resolveAssetUrl } from "@/utils/assetHelpers";
import { FileImage } from "lucide-react";
import { fallbackText } from "@/utils/formatters";

export default function ItemCard({ item, index }) {
    const imageUrl = resolveAssetUrl(item?.img_item_url);

    return (
        <div className="tracking-row d-flex align-items-center justify-content-between gap-3" style={{ borderRadius: 8 }}>
            <div className="d-flex align-items-center gap-3" style={{ minWidth: 0 }}>
                <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                        width: 44,
                        height: 44,
                        borderRadius: 8,
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        overflow: "hidden",
                    }}
                >
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={item?.item_name || "Item shipment"}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                    ) : (
                        <FileImage size={19} />
                    )}
                </div>

                <div style={{ minWidth: 0 }}>
                    <div className="tracking-code mb-1">ITEM {String(index + 1).padStart(2, "0")}</div>

                    <div
                        className="body-font fw-semibold text-truncate"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                    >
                        {fallbackText(item?.item_name)}
                    </div>

                    <div
                        className="body-font text-truncate"
                        style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.76rem" }}
                    >
                        Qty {fallbackText(item?.quantity, 0)}
                        {item?.description ? ` · ${item.description}` : ""}
                    </div>
                </div>
            </div>

            <button
                type="button"
                disabled={!imageUrl}
                onClick={() => imageUrl && window.open(imageUrl, "_blank", "noopener,noreferrer")}
                className="btn d-flex align-items-center justify-content-center flex-shrink-0"
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 6,
                    border: "1px solid var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                    opacity: imageUrl ? 1 : 0.45,
                }}
            >
                <FileImage size={15} />
            </button>
        </div>
    );
}

import { Package } from "lucide-react";

/**
 * BoxIllustration — representasi visual box fisik.
 *
 * Status "available": border putus-putus (belum diambil/disegel).
 * Status "carried": border solid + aksen garis airmail di pojok
 * (sudah berjalan/dibawa driver).
 *
 * Props:
 * - boxCode: kode box, misal "BOX-0231"
 * - itemCount: jumlah shipment di dalam box
 * - status: "available" | "carried"
 * - subLabel: teks tambahan kecil di bawah (misal nama driver/waktu)
 * - onClick: opsional, untuk box yang bisa di-tap (misal di-scan)
 */
export default function BoxIllustration({
  boxCode,
  itemCount,
  status = "available",
  subLabel,
  onClick,
}) {
  const isAvailable = status === "available";

  const content = (
    <div className="box-illustration">
      <div
        className={`box-illustration__shape ${
          isAvailable ? "box-illustration__shape--available" : "box-illustration__shape--carried"
        }`}
      >
        <Package
          size={28}
          strokeWidth={1.75}
          color="var(--airmail-ink)"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            opacity: isAvailable ? 0.55 : 0.9,
          }}
        />
      </div>
      <div className="box-illustration__label">{boxCode}</div>
      <div className="box-illustration__sub">
        {itemCount} kiriman{subLabel ? ` · ${subLabel}` : ""}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="border-0 bg-transparent p-0 w-100"
        style={{ cursor: "pointer" }}
      >
        {content}
      </button>
    );
  }

  return content;
}

import {
  ArrowRightLeft,
  CheckCircle,
  Edit3,
  FileText,
  Image as ImageIcon,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import useCreateShipmentStore from "@/stores/createShipmentStore";

function getItemTypeLabel(type) {
  return type === "PACKAGE" ? "Package" : "Document";
}

function ReviewSectionHeader({ title, onEdit }) {
  return (
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h3 className="fs-6 fw-bold mb-0">{title}</h3>
      <button
        type="button"
        className="btn btn-outline-primary btn-sm rounded-3 d-inline-flex align-items-center gap-1"
        onClick={onEdit}
      >
        <Edit3 size={14} /> Edit
      </button>
    </div>
  );
}

export default function StepReview({ setStep }) {
  const { title, description, routes } = useCreateShipmentStore();

  const totalRecipients = routes.reduce(
    (total, route) => total + (route.recipients?.length || 0),
    0,
  );
  const totalItems = routes.reduce(
    (total, route) =>
      total +
      (route.recipients || []).reduce(
        (recipientTotal, recipient) => recipientTotal + (recipient.items?.length || 0),
        0,
      ),
    0,
  );
  const totalImages = routes.reduce(
    (total, route) =>
      total +
      (route.recipients || []).reduce(
        (recipientTotal, recipient) =>
          recipientTotal + (recipient.items || []).filter((item) => item.image_file).length,
        0,
      ),
    0,
  );

  return (
    <section className="animate__animated animate__fadeIn">
      <div className="d-flex align-items-center mb-2">
        <CheckCircle size={28} className="text-success me-2" />
        <h2 className="h4 fw-bold mb-0">Review & Kirim</h2>
      </div>
      <p className="text-secondary mb-4">
        Pastikan data pengiriman sudah benar. Setelah dikirim, backend akan membuat kode resi,
        barcode/QR item, status awal, dan log pengiriman.
      </p>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="bg-light border rounded-4 p-3 h-100">
            <div className="text-secondary small">Destinasi</div>
            <div className="fs-4 fw-bold">{routes.length}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="bg-light border rounded-4 p-3 h-100">
            <div className="text-secondary small">Penerima</div>
            <div className="fs-4 fw-bold">{totalRecipients}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="bg-light border rounded-4 p-3 h-100">
            <div className="text-secondary small">Barang</div>
            <div className="fs-4 fw-bold">{totalItems}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="bg-light border rounded-4 p-3 h-100">
            <div className="text-secondary small">Gambar</div>
            <div className="fs-4 fw-bold">{totalImages}</div>
          </div>
        </div>
      </div>

      <div className="d-flex flex-column gap-4">
        <section className="border rounded-4 p-3 p-lg-4 bg-white">
          <ReviewSectionHeader title="Informasi Dasar" onEdit={() => setStep(1)} />
          <div className="row g-3">
            <div className="col-12 col-lg-5">
              <div className="text-secondary small mb-1">Judul</div>
              <div className="fw-bold">{title || "-"}</div>
            </div>
            <div className="col-12 col-lg-7">
              <div className="text-secondary small mb-1">Deskripsi</div>
              <div className="small">{description || "-"}</div>
            </div>
          </div>
        </section>

        <section className="border rounded-4 p-3 p-lg-4 bg-white">
          <ReviewSectionHeader title="Destinasi, Penerima, dan Barang" onEdit={() => setStep(2)} />

          <div className="d-flex flex-column gap-3">
            {routes.map((route, routeIndex) => (
              <div key={route.temp_id || routeIndex} className="border rounded-4 p-3 bg-light">
                <div className="d-flex align-items-start gap-3 mb-3">
                  <div
                    className="rounded-4 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 44, height: 44 }}
                  >
                    <MapPin size={20} />
                  </div>

                  <div className="flex-grow-1" style={{ minWidth: 0 }}>
                    <div className="fw-bold">
                      Destinasi {routeIndex + 1}: {route.location_name || "-"}
                    </div>
                    <div className="small text-secondary">
                      {route.notes || "Tanpa catatan destinasi"}
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-3">
                  {(route.recipients || []).map((recipient, recipientIndex) => (
                    <div
                      key={recipient.temp_id || recipientIndex}
                      className="bg-white border rounded-4 p-3"
                    >
                      <div className="d-flex align-items-start gap-2 mb-3">
                        <UserRound size={18} className="text-primary mt-1" />
                        <div>
                          <div className="fw-bold small">
                            {recipient.recipient_name || `Penerima ${recipientIndex + 1}`}
                          </div>
                          <div className="small text-secondary">
                            {recipient.notes || "Ruangan/catatan belum diisi"}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex flex-column gap-2">
                        {(recipient.items || []).map((item, itemIndex) => (
                          <div
                            key={item.temp_id || itemIndex}
                            className="border rounded-4 p-3 d-flex align-items-start gap-3"
                          >
                            <div
                              className="rounded-4 bg-light border d-flex align-items-center justify-content-center flex-shrink-0"
                              style={{ width: 42, height: 42 }}
                            >
                              {item.item_type === "PACKAGE" ? (
                                <Package size={18} />
                              ) : (
                                <FileText size={18} />
                              )}
                            </div>

                            <div className="flex-grow-1" style={{ minWidth: 0 }}>
                              <div className="fw-bold small text-truncate">
                                {item.item_name || `Barang ${itemIndex + 1}`}
                              </div>
                              <div className="small text-secondary">
                                {getItemTypeLabel(item.item_type)} •{" "}
                                {item.description || "Tanpa deskripsi"}
                              </div>
                              <div className="d-flex flex-wrap gap-2 mt-2">
                                <span className="badge bg-secondary-subtle text-secondary rounded-pill d-inline-flex align-items-center gap-1">
                                  <ImageIcon size={12} />{" "}
                                  {item.image_name ? "Ada gambar" : "Tanpa gambar"}
                                </span>
                                {item.is_round_trip && (
                                  <span className="badge bg-primary-subtle text-primary rounded-pill d-inline-flex align-items-center gap-1">
                                    <ArrowRightLeft size={12} /> Round trip
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

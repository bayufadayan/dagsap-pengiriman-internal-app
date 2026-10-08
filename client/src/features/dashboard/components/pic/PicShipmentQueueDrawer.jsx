import "./PicShipmentQueueDrawer.css";

import { ArrowRight, Box, ChevronDown, ChevronUp, MapPin, PackageSearch } from "lucide-react";
import { useRef, useState } from "react";
import { Offcanvas } from "react-bootstrap";

import MySearchField from "@/components/ui/MySearchField";
import MySearchSelectField from "@/components/ui/MySearchSelectField";
import formatCreatedAt from "@/utils/formatCreatedAt";
import truncateWords from "@/utils/truncateWords";

export default function PicShipmentQueueDrawer({
  queue,
  boxes = [],
  initialTargetBoxId = "",
  onClose,
  onSubmit,
}) {
  const [activeTab, setActiveTab] = useState("ready_for_box");
  const [query, setQuery] = useState("");
  const [targetBoxId, setTargetBoxId] = useState(initialTargetBoxId);
  const [selectedShipmentIds, setSelectedShipmentIds] = useState([]);
  const [expandedShipmentId, setExpandedShipmentId] = useState(null);
  const [isBoxSelectHighlighted, setIsBoxSelectHighlighted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const boxSelectRef = useRef(null);

  const targetBox = boxes.find((boxItem) => boxItem.id === targetBoxId) ?? null;
  const boxOptions = boxes.map((boxItem) => ({
    value: boxItem.id,
    label: `${boxItem.code} - ${boxItem.name}`,
  }));
  const selectedBoxOption =
    boxOptions.find((boxOption) => boxOption.value === targetBoxId) ?? null;
  const keyword = query.trim().toLowerCase();
  const shipments = queue[activeTab].filter((shipment) =>
    [
      shipment.code,
      shipment.sender?.name,
      shipment.recipient?.name,
      shipment.origin_location?.name,
      shipment.destination_location?.name,
      shipment.current_location?.name,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword)),
  );

  function handleTabChange(nextTab) {
    setActiveTab(nextTab);
    setSelectedShipmentIds([]);
    setExpandedShipmentId(null);
    setSubmitError("");
  }

  function handleShipmentToggle(shipmentId) {
    setSubmitError("");
    setSelectedShipmentIds((current) =>
      current.includes(shipmentId)
        ? current.filter((currentId) => currentId !== shipmentId)
        : [...current, shipmentId],
    );
  }

  async function handleFooterAction() {
    if (!targetBox) {
      setIsBoxSelectHighlighted(true);
      boxSelectRef.current?.focus();

      return;
    }

    if (selectedShipmentIds.length === 0) {
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await onSubmit({ boxId: targetBox.id, shipmentIds: selectedShipmentIds });
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ??
          error.message ??
          "Shipment gagal dimasukkan ke box.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Offcanvas
      show
      placement="end"
      keyboard={!isSubmitting}
      onHide={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
      className="pic-shipment-queue-drawer"
      aria-labelledby="pic-shipment-queue-title"
    >
      <Offcanvas.Header closeButton={!isSubmitting} closeLabel="Tutup antrean shipment">
        <div className="pic-shipment-queue-drawer__target">
          <span className="pic-shipment-queue-drawer__target-icon" aria-hidden="true">
            <Box size={20} />
          </span>

          <div className="pic-shipment-queue-drawer__target-copy">
            <span>Box tujuan</span>
            <Offcanvas.Title
              id="pic-shipment-queue-title"
              as="h2"
              className={targetBox ? "" : "is-placeholder"}
            >
              {targetBox?.name || "Box tujuan belum dipilih"}
            </Offcanvas.Title>
            <p>
              {targetBox
                ? `${targetBox.code} • ${targetBox.destination_location?.name ?? "Tujuan belum ditentukan"}`
                : "Pilih box sebelum memproses shipment."}
            </p>

            <MySearchSelectField
              ref={boxSelectRef}
              className={`pic-shipment-queue-drawer__box-select${
                isBoxSelectHighlighted ? " is-highlighted" : ""
              }`}
              showLabel={false}
              label="Pilih box tujuan"
              options={boxOptions}
              value={selectedBoxOption}
              placeholder="Pilih box"
              noOptionsText="Box tidak ditemukan."
              openMenuOnFocus
              isDisabled={isSubmitting}
              onBlur={() => setIsBoxSelectHighlighted(false)}
              onChange={(option) => {
                setTargetBoxId(option?.value ?? "");
                setIsBoxSelectHighlighted(false);
                setSubmitError("");
              }}
            />
          </div>
        </div>
      </Offcanvas.Header>

      <Offcanvas.Body>
        <div className="pic-shipment-queue-drawer__tabs" role="tablist" aria-label="Jenis antrean">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ready_for_box"}
            className={activeTab === "ready_for_box" ? "is-active" : ""}
            disabled={isSubmitting}
            onClick={() => handleTabChange("ready_for_box")}
          >
            Siap Dikemas
            <span>{queue.summary.ready_for_box}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ready_to_receive"}
            className={activeTab === "ready_to_receive" ? "is-active" : ""}
            disabled={isSubmitting}
            onClick={() => handleTabChange("ready_to_receive")}
          >
            Siap Diterima
            <span>{queue.summary.ready_to_receive}</span>
          </button>
        </div>

        <MySearchField
          className="pic-shipment-queue-drawer__search"
          showLabel={false}
          label="Cari shipment"
          placeholder="Cari kode, pengirim, penerima, atau tujuan"
          value={query}
          disabled={isSubmitting}
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className="pic-shipment-queue-drawer__list">
          {shipments.length > 0 ? (
            shipments.map((shipment) => {
              const isSelected = selectedShipmentIds.includes(shipment.id);
              const isExpanded = expandedShipmentId === shipment.id;
              const detailId = `pic-shipment-detail-${shipment.id}`;

              return (
                <article
                  key={shipment.id}
                  className={`pic-shipment-queue-drawer__item${isSelected ? " is-selected" : ""}`}
                >
                  <div className="pic-shipment-queue-drawer__item-main">
                    <label className="pic-shipment-queue-drawer__check">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isSubmitting}
                        onChange={() => handleShipmentToggle(shipment.id)}
                      />
                      <span className="visually-hidden">Pilih shipment {shipment.code}</span>
                    </label>

                    <div className="pic-shipment-queue-drawer__item-copy">
                      <strong>{shipment.code}</strong>
                      <span>{truncateWords(shipment.sender.name, 2)} <ArrowRight size={14}/> {truncateWords(shipment.recipient.name, 3)}</span>
                      <small className="pic-shipment-queue-drawer__route">
                        <MapPin size={13} aria-hidden="true" />
                        <span>
                          {shipment.origin_location?.name ?? shipment.current_location?.name ?? "-"}
                        </span>
                        <ArrowRight size={12} aria-hidden="true" />
                        <span>{shipment.destination_location?.name ?? "-"}</span>
                      </small>
                    </div>

                    <time dateTime={shipment.created_at}>
                      {formatCreatedAt(shipment.created_at)}
                    </time>

                    <button
                      type="button"
                      className="pic-shipment-queue-drawer__expand"
                      aria-label={`${isExpanded ? "Tutup" : "Lihat"} detail shipment ${shipment.code}`}
                      aria-expanded={isExpanded}
                      aria-controls={detailId}
                      onClick={() => setExpandedShipmentId(isExpanded ? null : shipment.id)}
                    >
                      {isExpanded ? (
                        <ChevronUp size={16} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div id={detailId} className="pic-shipment-queue-drawer__item-detail">
                      <strong>Isi ({shipment.item_count} item)</strong>
                      <ul>
                        {shipment.items.map((item) => (
                          <li key={item.id}>
                            <span>{item.name}</span>
                            <small>{item.quantity} pcs</small>
                          </li>
                        ))}
                      </ul>
                      {shipment.notes && <p>Catatan: {shipment.notes}</p>}
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="pic-shipment-queue-drawer__empty" role="status">
              <PackageSearch size={22} aria-hidden="true" />
              <strong>Shipment tidak ditemukan</strong>
              <span>Coba gunakan kata kunci lain.</span>
            </div>
          )}
        </div>
      </Offcanvas.Body>

      {submitError && (
        <p className="pic-shipment-queue-drawer__submit-error" role="alert">
          {submitError}
        </p>
      )}

      <footer className="pic-shipment-queue-drawer__footer">
        <div>
          <strong>{selectedShipmentIds.length} shipment dipilih</strong>
          <span>{targetBox ? targetBox.code : "Box tujuan belum dipilih"}</span>
        </div>
        <button
          type="button"
          disabled={isSubmitting || (Boolean(targetBox) && selectedShipmentIds.length === 0)}
          aria-busy={isSubmitting}
          onClick={handleFooterAction}
        >
          {isSubmitting
            ? "Memasukkan..."
            : targetBox
              ? "Masukkan ke Box"
              : "Pilih Box Tujuan"}
        </button>
      </footer>
    </Offcanvas>
  );
}

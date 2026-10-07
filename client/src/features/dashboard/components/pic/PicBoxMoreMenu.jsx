import "./PicBoxMoreMenu.css";

import {
  Download,
  ListTree,
  LockKeyhole,
  MapPin,
  MoreHorizontal,
  PackageX,
  PencilLine,
  Printer,
  QrCode,
  Trash2,
  UnlockKeyhole,
} from "lucide-react";
import { Dropdown } from "react-bootstrap";

const MENU_POPPER_CONFIG = {
  strategy: "absolute",
  modifiers: [
    {
      name: "offset",
      options: { offset: [0, 6] },
    },
    {
      name: "preventOverflow",
      options: { boundary: "viewport", padding: 8 },
    },
  ],
};

export default function PicBoxMoreMenu({
  box,
  isOpen,
  canEditDestination = true,
  onToggle,
  onViewContents,
  onAction,
}) {
  const isOpenBox = box.status === "open";
  const isLockedBox = box.status === "locked";
  const shipmentCount = box.shipment_count ?? 0;
  const canLock = isOpenBox;
  const canEmpty = isOpenBox;
  const canDelete = isOpenBox && shipmentCount === 0;

  function handleAction(action) {
    onToggle?.(false);
    onAction?.(action, box);
  }

  return (
    <Dropdown
      align="end"
      className="pic-box-more-menu"
      show={isOpen}
      onToggle={onToggle}
      onClick={(event) => event.stopPropagation()}
    >
      <Dropdown.Toggle
        type="button"
        className="pic-box-more-menu__toggle"
        aria-label={`Buka menu box ${box.code}`}
      >
        <MoreHorizontal size={17} aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu flip popperConfig={MENU_POPPER_CONFIG}>
        <Dropdown.Item as="button" type="button" onClick={() => onViewContents?.(box)}>
          <ListTree size={17} aria-hidden="true" />
          Lihat Isi Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled={!isOpenBox || !onAction}
          title={isOpenBox ? "Ubah nama box" : "Nama hanya dapat diubah saat box terbuka"}
          onClick={() => handleAction("rename")}
        >
          <PencilLine size={17} aria-hidden="true" />
          Ubah Nama Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled={!isOpenBox || !canEditDestination || !onAction}
          title={
            !canEditDestination
              ? "Tujuan tidak digunakan pada metode pickup lokasi ini"
              : isOpenBox
                ? "Ubah tujuan box"
                : "Tujuan hanya dapat diubah saat box terbuka"
          }
          onClick={() => handleAction("destination")}
        >
          <MapPin size={17} aria-hidden="true" />
          Ubah Tujuan Box
        </Dropdown.Item>

        <Dropdown.Item as="button" type="button" disabled title="Fitur QR belum tersedia">
          <QrCode size={17} aria-hidden="true" />
          Lihat QR Code
        </Dropdown.Item>

        <Dropdown.Item as="button" type="button" disabled title="Fitur QR belum tersedia">
          <Download size={17} aria-hidden="true" />
          Download QR Code
        </Dropdown.Item>

        <Dropdown.Item as="button" type="button" disabled title="Fitur QR belum tersedia">
          <Printer size={17} aria-hidden="true" />
          Print QR Code
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled={!canEmpty || !onAction}
          title={
            isOpenBox
              ? "Keluarkan semua shipment dari box"
              : "Hanya box terbuka yang dapat dikosongkan"
          }
          onClick={() => handleAction("empty")}
        >
          <PackageX size={17} aria-hidden="true" />
          Kosongkan Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled={(!canLock && !isLockedBox) || !onAction}
          title={
            isLockedBox
              ? "Buka kunci box"
              : !isOpenBox
                ? "Status box ini tidak dapat dikunci"
                : "Kunci box"
          }
          onClick={() => handleAction(isLockedBox ? "unlock" : "lock")}
        >
          {isLockedBox ? (
            <UnlockKeyhole size={17} aria-hidden="true" />
          ) : (
            <LockKeyhole size={17} aria-hidden="true" />
          )}
          {isLockedBox ? "Buka Kunci Box" : "Kunci Box"}
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          className="pic-box-more-menu__danger"
          disabled={!canDelete || !onAction}
          title={
            !isOpenBox
              ? "Hanya box terbuka yang dapat dihapus"
              : shipmentCount > 0
                ? "Kosongkan box sebelum menghapusnya"
                : "Hapus box"
          }
          onClick={() => handleAction("delete")}
        >
          <Trash2 size={17} aria-hidden="true" />
          Hapus Box
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

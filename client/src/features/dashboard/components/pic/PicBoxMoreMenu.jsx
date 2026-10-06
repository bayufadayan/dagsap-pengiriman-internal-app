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
} from "lucide-react";
import { Dropdown } from "react-bootstrap";

export default function PicBoxMoreMenu({ box, onViewContents }) {
  return (
    <Dropdown
      align="end"
      className="pic-box-more-menu"
      onClick={(event) => event.stopPropagation()}
    >
      <Dropdown.Toggle
        type="button"
        className="pic-box-more-menu__toggle"
        aria-label={`Buka menu box ${box.code}`}
      >
        <MoreHorizontal size={17} aria-hidden="true" />
      </Dropdown.Toggle>

      <Dropdown.Menu>
        <Dropdown.Item
          as="button"
          type="button"
          onClick={() => onViewContents?.(box)}
        >
          <ListTree size={17} aria-hidden="true" />
          Lihat Isi Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <PencilLine size={17} aria-hidden="true" />
          Ubah Nama Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <MapPin size={17} aria-hidden="true" />
          Ubah Tujuan Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <QrCode size={17} aria-hidden="true" />
          Lihat QR Code
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <Download size={17} aria-hidden="true" />
          Download QR Code
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <Printer size={17} aria-hidden="true" />
          Print QR Code
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <PackageX size={17} aria-hidden="true" />
          Kosongkan Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          disabled
          title="Fitur belum tersedia"
        >
          <LockKeyhole size={17} aria-hidden="true" />
          Kunci Box
        </Dropdown.Item>

        <Dropdown.Item
          as="button"
          type="button"
          className="pic-box-more-menu__danger"
          disabled
          title="Fitur belum tersedia"
        >
          <Trash2 size={17} aria-hidden="true" />
          Hapus Box
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}

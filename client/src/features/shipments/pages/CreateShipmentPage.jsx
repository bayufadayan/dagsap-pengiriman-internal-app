import { useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  Edit3,
  FileImage,
  MapPin,
  PackagePlus,
  Plus,
  Search,
  Send,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";

const DUMMY_CURRENT_USER = {
  sender_id: "3f8eb514-0615-48fc-a370-3167c4acbf63",
  sender_name: "Budi Santoso",
  sender_phone: "",
  origin_location_id: "69e16ba8-6978-470c-a660-d6e5689d5ea9",
  origin_location_name: "Kantor Pusat Jakarta",
};

const DUMMY_RECIPIENTS = [
  {
    id: "d7871325-15a0-4f46-b642-dd03b3c9d894",
    name: "Siti Wijaya",
    phone: "",
    location: "Pabrik Sentul",
  },
  {
    id: "83b2b4e1-3e99-4d0c-9a19-9906f8b93a21",
    name: "Andi Saputra",
    phone: "081234567890",
    location: "Cabang Bandung",
  },
  {
    id: "75b38f02-2d1e-423b-b761-8e6a0f31cdee",
    name: "Reza Firmansyah",
    phone: "",
    location: "Gudang Bekasi",
  },
];

const DUMMY_LOCATIONS = [
  {
    id: "a603e227-cabc-4954-b55c-51326ab4fb5a",
    name: "Pabrik Sentul",
    address: "Bogor, Jawa Barat",
  },
  { id: "fd7b4fd5-1075-47c2-b7e8-12d831fd0caa", name: "Kantor Cabang Bandung", address: "Bandung" },
  { id: "c587ff04-4411-4210-9042-beb7c5fa991a", name: "Gudang Bekasi", address: "Bekasi" },
];

const INITIAL_ITEMS = [
  {
    id: 1,
    item_name: "Dokumen Kontrak Konsumen Deposit",
    quantity: 1,
    description: "Map coklat",
    img_item_url: "",
  },
  {
    id: 2,
    item_name: "Laporan Penjualan",
    quantity: 1,
    description: "",
    img_item_url: "",
  },
];

function SoftCard({ children, className = "", style }) {
  return (
    <div
      className={`kpi-card ${className}`}
      style={{
        padding: "1.15rem",
        borderRadius: 8,
        border: "1px solid var(--airmail-pale)",
        boxShadow: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionTitle({ icon: Icon, title, description }) {
  return (
    <div className="d-flex align-items-start gap-2 mb-3">
      <div
        className="d-flex align-items-center justify-content-center flex-shrink-0"
        style={{
          width: 34,
          height: 34,
          borderRadius: 6,
          backgroundColor: "var(--airmail-pale)",
          color: "var(--airmail-ink)",
        }}
      >
        <Icon size={17} strokeWidth={2.1} />
      </div>

      <div>
        <h2
          className="header-font fw-bold mb-1"
          style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
        >
          {title}
        </h2>
        {description && (
          <p
            className="body-font mb-0"
            style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <label
      className="body-font fw-semibold mb-1"
      style={{ color: "var(--airmail-ink)", fontSize: "0.78rem" }}
    >
      {children}
    </label>
  );
}

function TextInput({ style, ...props }) {
  return (
    <input
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 44,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        ...style,
      }}
    />
  );
}

function TextArea({ style, ...props }) {
  return (
    <textarea
      {...props}
      className="form-control body-font"
      style={{
        minHeight: 98,
        borderRadius: 6,
        borderColor: "var(--airmail-pale)",
        color: "var(--airmail-ink)",
        fontSize: "0.86rem",
        boxShadow: "none",
        resize: "vertical",
        ...style,
      }}
    />
  );
}

function SearchSelect({ label, placeholder, options, value, onChange }) {
  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const selected = options.find((item) => item.id === value);
  const filtered = options.filter((item) =>
    item.name.toLowerCase().includes(keyword.toLowerCase()),
  );

  return (
    <div className="position-relative">
      <FieldLabel>{label}</FieldLabel>

      <div
        className="d-flex align-items-center gap-2"
        style={{
          border: "1px solid var(--airmail-pale)",
          borderRadius: 6,
          minHeight: 44,
          padding: "0 0.75rem",
          backgroundColor: "#fff",
        }}
      >
        <Search size={16} color="var(--airmail-ink)" style={{ opacity: 0.55 }} />
        <input
          type="text"
          value={isOpen ? keyword : selected?.name || ""}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setKeyword(event.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="border-0 outline-0 body-font flex-grow-1"
          style={{
            color: "var(--airmail-ink)",
            fontSize: "0.86rem",
            minWidth: 0,
            boxShadow: "none",
          }}
        />
      </div>

      {isOpen && (
        <div
          className="position-absolute w-100 bg-white"
          style={{
            top: "calc(100% + 6px)",
            left: 0,
            zIndex: 20,
            border: "1px solid var(--airmail-pale)",
            borderRadius: 8,
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(26,43,76,0.08)",
          }}
        >
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChange(item.id);
                setKeyword("");
                setIsOpen(false);
              }}
              className="w-100 border-0 bg-white text-start"
              style={{
                padding: "0.75rem 0.9rem",
                color: "var(--airmail-ink)",
                borderBottom: "1px solid var(--airmail-pale)",
              }}
            >
              <div className="body-font fw-semibold" style={{ fontSize: "0.84rem" }}>
                {item.name}
              </div>
              <div className="body-font" style={{ fontSize: "0.76rem", opacity: 0.58 }}>
                {item.location || item.address || "Tidak ada detail"}
              </div>
            </button>
          ))}

          {filtered.length === 0 && (
            <div
              className="body-font"
              style={{ padding: "0.8rem 0.9rem", color: "var(--airmail-ink)", opacity: 0.6 }}
            >
              Data tidak ditemukan
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CreateShipmentPage() {
  const [isRoundTrip, setIsRoundTrip] = useState(true);
  const [isOriginEditable, setIsOriginEditable] = useState(false);
  const [destinationId, setDestinationId] = useState("a603e227-cabc-4954-d55c-51326ab4fb5a");
  const [recipientId, setRecipientId] = useState("d7871325-15a0-4f46-b642-dd03b3c9d894");
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);

  const selectedRecipient = DUMMY_RECIPIENTS.find((item) => item.id === recipientId);
  const selectedDestination = DUMMY_LOCATIONS.find((item) => item.id === destinationId);

  function addDummyItem() {
    setItems((current) => [
      ...current,
      {
        id: Date.now(),
        item_name: "Barang Baru",
        quantity: 1,
        description: "",
        img_item_url: "",
      },
    ]);
    setIsItemModalOpen(false);
  }

  function removeItem(itemId) {
    setItems((current) => current.filter((item) => item.id !== itemId));
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="px-3 pt-4 pb-2 d-md-none">
          <Greeting />
        </div>

        <div className="px-3 px-md-0">
          <div className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
            <div>
              <p
                className="body-font mb-1"
                style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
              >
                Buat permintaan baru
              </p>
              <h1
                className="header-font fw-bold mb-0"
                style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
              >
                Create Shipment
              </h1>
            </div>

            <button
              type="button"
              className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
              style={{
                backgroundColor: "var(--airmail-mid)",
                color: "var(--airmail-white)",
                borderRadius: 6,
                border: "none",
                padding: "0.7rem 1.15rem",
                fontSize: "0.86rem",
              }}
            >
              <Send size={16} />
              Kirim Request
            </button>
          </div>

          <SoftCard className="mb-4">
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex align-items-start gap-2">
                <div
                  className="d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 8,
                    backgroundColor: "var(--airmail-pale)",
                    color: "var(--airmail-ink)",
                  }}
                >
                  <MapPin size={18} />
                </div>

                <div>
                  <div className="tracking-code mb-1">LOKASI ASAL</div>
                  <h2
                    className="header-font fw-bold mb-1"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.02rem" }}
                  >
                    {DUMMY_CURRENT_USER.origin_location_name}
                  </h2>
                  <p
                    className="body-font mb-0"
                    style={{ color: "var(--airmail-ink)", opacity: 0.58, fontSize: "0.8rem" }}
                  >
                    Default dari akun yang sedang login
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOriginEditable((current) => !current)}
                className="btn d-flex align-items-center justify-content-center gap-2 fw-semibold"
                style={{
                  border: "1px solid var(--airmail-pale)",
                  color: "var(--airmail-ink)",
                  borderRadius: 6,
                  minHeight: 42,
                  fontSize: "0.82rem",
                }}
              >
                <Edit3 size={15} />
                {isOriginEditable ? "Batal Ganti" : "Ganti Asal"}
              </button>
            </div>

            {isOriginEditable && (
              <div className="mt-3">
                <SearchSelect
                  label="Pilih Lokasi Asal Baru"
                  placeholder="Cari lokasi asal..."
                  options={DUMMY_LOCATIONS}
                  value=""
                  onChange={() => {}}
                />
              </div>
            )}
          </SoftCard>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <div className="d-flex flex-column gap-3">
                <SoftCard>
                  <SectionTitle
                    icon={MapPin}
                    title="Lokasi Akhir"
                    description="Tentukan tujuan akhir pengiriman terlebih dahulu."
                  />

                  <SearchSelect
                    label="Lokasi Tujuan"
                    placeholder="Cari lokasi tujuan..."
                    options={DUMMY_LOCATIONS}
                    value={destinationId}
                    onChange={setDestinationId}
                  />

                  <button
                    type="button"
                    onClick={() => setIsRoundTrip((current) => !current)}
                    className="w-100 d-flex align-items-center justify-content-between text-start mt-3"
                    style={{
                      backgroundColor: isRoundTrip ? "var(--airmail-pale)" : "#fff",
                      border: "1px solid var(--airmail-pale)",
                      borderRadius: 6,
                      padding: "0.8rem 0.9rem",
                      color: "var(--airmail-ink)",
                    }}
                  >
                    <span className="d-flex align-items-center gap-2">
                      <ArrowLeftRight size={17} />
                      <span className="body-font fw-semibold" style={{ fontSize: "0.86rem" }}>
                        Pengiriman pulang-pergi
                      </span>
                    </span>

                    <span
                      className="body-font fw-bold"
                      style={{
                        color: isRoundTrip ? "var(--airmail-mid)" : "var(--airmail-ink)",
                        opacity: isRoundTrip ? 1 : 0.45,
                        fontSize: "0.78rem",
                      }}
                    >
                      {isRoundTrip ? "AKTIF" : "NONAKTIF"}
                    </span>
                  </button>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={UserRound}
                    title="Penerima"
                    description="Pilih penerima yang akan menerima barang atau dokumen."
                  />

                  <div className="row g-3">
                    <div className="col-12">
                      <SearchSelect
                        label="Nama Penerima"
                        placeholder="Cari penerima..."
                        options={DUMMY_RECIPIENTS}
                        value={recipientId}
                        onChange={setRecipientId}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <FieldLabel>Pengirim</FieldLabel>
                      <TextInput value={DUMMY_CURRENT_USER.sender_name} disabled />
                    </div>

                    <div className="col-12 col-md-6">
                      <FieldLabel>No. HP Pengirim</FieldLabel>
                      <TextInput value={DUMMY_CURRENT_USER.sender_phone || "-"} disabled />
                    </div>
                  </div>
                </SoftCard>

                <SoftCard>
                  <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <SectionTitle
                      icon={PackagePlus}
                      title="Daftar Barang"
                      description="Barang ditampilkan ringkas. Detail input ada di modal."
                    />

                    <button
                      type="button"
                      onClick={() => setIsItemModalOpen(true)}
                      className="btn d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: "var(--airmail-pale)",
                        color: "var(--airmail-ink)",
                        border: "none",
                        borderRadius: 6,
                        padding: "0.55rem 0.85rem",
                        fontSize: "0.8rem",
                      }}
                    >
                      <Plus size={15} />
                      Tambah
                    </button>
                  </div>

                  <div className="d-flex flex-column gap-2">
                    {items.map((item, index) => (
                      <div
                        key={item.id}
                        className="tracking-row d-flex align-items-center justify-content-between gap-3"
                      >
                        <div>
                          <div className="tracking-code mb-1">
                            ITEM {String(index + 1).padStart(2, "0")}
                          </div>
                          <div
                            className="body-font fw-semibold"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.86rem" }}
                          >
                            {item.item_name}
                          </div>
                          <div
                            className="body-font"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.58,
                              fontSize: "0.76rem",
                            }}
                          >
                            Qty {item.quantity}
                            {item.description ? ` · ${item.description}` : ""}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="btn d-flex align-items-center justify-content-center"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 6,
                            border: "1px solid var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </SoftCard>

                <SoftCard>
                  <SectionTitle
                    icon={FileImage}
                    title="Catatan Pengiriman"
                    description="Instruksi khusus untuk PIC atau driver."
                  />

                  <TextArea
                    defaultValue="Untuk Pabrik sentul dan di ttd"
                    placeholder="Catatan..."
                  />
                </SoftCard>

                <button
                  type="button"
                  className="btn d-md-none d-flex align-items-center justify-content-center gap-2 w-100 fw-semibold"
                  style={{
                    backgroundColor: "var(--airmail-mid)",
                    color: "var(--airmail-white)",
                    borderRadius: 6,
                    border: "none",
                    minHeight: 48,
                    fontSize: "0.9rem",
                  }}
                >
                  <Send size={17} />
                  Kirim Request
                </button>
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="position-sticky" style={{ top: 24 }}>
                <SoftCard>
                  <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                  <h2
                    className="header-font fw-bold mb-2"
                    style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}
                  >
                    Ringkasan Request
                  </h2>

                  <div className="d-flex flex-column gap-2">
                    <div className="tracking-row">
                      <div className="tracking-code">ASAL</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {DUMMY_CURRENT_USER.origin_location_name}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">TUJUAN</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {selectedDestination?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row">
                      <div className="tracking-code">PENERIMA</div>
                      <div
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                      >
                        {selectedRecipient?.name || "Belum dipilih"}
                      </div>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">TOTAL ITEM</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          {items.length} barang
                        </div>
                      </div>
                      <span className="status-stamp status-stamp--pending">Draft</span>
                    </div>

                    <div className="tracking-row d-flex align-items-center justify-content-between">
                      <div>
                        <div className="tracking-code">ROUND TRIP</div>
                        <div
                          className="body-font"
                          style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                        >
                          {isRoundTrip ? "Ya, perlu kembali" : "Tidak"}
                        </div>
                      </div>

                      {isRoundTrip && <CheckCircle2 size={18} color="var(--airmail-mid)" />}
                    </div>
                  </div>
                </SoftCard>
              </div>
            </div>
          </div>
        </div>

        {isItemModalOpen && (
          <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
            style={{
              backgroundColor: "rgba(26,43,76,0.28)",
              zIndex: 1050,
              padding: "1rem",
            }}
          >
            <div
              className="bg-white w-100"
              style={{
                maxWidth: 620,
                borderRadius: 10,
                border: "1px solid var(--airmail-pale)",
                overflow: "hidden",
              }}
            >
              <div className="airmail-stripe" style={{ height: 6 }} />

              <div className="p-3 p-md-4">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                  <SectionTitle
                    icon={PackagePlus}
                    title="Tambah Barang"
                    description="UI modal dulu. Logic submit API nanti bisa dipasang belakangan."
                  />

                  <button
                    type="button"
                    onClick={() => setIsItemModalOpen(false)}
                    className="btn d-flex align-items-center justify-content-center"
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 6,
                      border: "1px solid var(--airmail-pale)",
                      color: "var(--airmail-ink)",
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-8">
                    <FieldLabel>Nama Barang</FieldLabel>
                    <TextInput placeholder="Contoh: Dokumen Kontrak Konsumen Deposit" />
                  </div>

                  <div className="col-12 col-md-4">
                    <FieldLabel>Jumlah</FieldLabel>
                    <TextInput type="number" min="1" defaultValue="1" />
                  </div>

                  <div className="col-12">
                    <FieldLabel>Keterangan</FieldLabel>
                    <TextArea placeholder="Contoh: Map coklat, perlu ditandatangani, dokumen rahasia, dll." />
                  </div>

                  <div className="col-12">
                    <FieldLabel>Foto / Upload File</FieldLabel>
                    <label
                      className="d-flex align-items-center justify-content-between gap-3"
                      style={{
                        border: "1px dashed var(--airmail-mid)",
                        backgroundColor: "#fff",
                        borderRadius: 8,
                        padding: "0.9rem",
                        cursor: "pointer",
                      }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="d-flex align-items-center justify-content-center"
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: 8,
                            backgroundColor: "var(--airmail-pale)",
                            color: "var(--airmail-ink)",
                          }}
                        >
                          <FileImage size={19} />
                        </div>

                        <div>
                          <p
                            className="body-font fw-semibold mb-1"
                            style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}
                          >
                            Upload foto barang
                          </p>
                          <p
                            className="body-font mb-0"
                            style={{
                              color: "var(--airmail-ink)",
                              opacity: 0.58,
                              fontSize: "0.76rem",
                            }}
                          >
                            Nanti file ini bisa kamu handle sendiri
                          </p>
                        </div>
                      </div>

                      <Upload size={18} color="var(--airmail-mid)" />
                      <input type="file" className="d-none" />
                    </label>
                  </div>
                </div>

                <div className="d-flex flex-column flex-md-row gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsItemModalOpen(false)}
                    className="btn fw-semibold w-100"
                    style={{
                      border: "1px solid var(--airmail-pale)",
                      color: "var(--airmail-ink)",
                      borderRadius: 6,
                      minHeight: 46,
                    }}
                  >
                    Batal
                  </button>

                  <button
                    type="button"
                    onClick={addDummyItem}
                    className="btn fw-semibold w-100"
                    style={{
                      backgroundColor: "var(--airmail-mid)",
                      color: "var(--airmail-white)",
                      borderRadius: 6,
                      border: "none",
                      minHeight: 46,
                    }}
                  >
                    Simpan Barang
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

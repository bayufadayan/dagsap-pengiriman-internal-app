import { useState } from "react";
import { Form, Button, Card } from "react-bootstrap";
import { ArrowLeft } from "lucide-react";

export default function CreateShipment() {
  const [step, setStep] = useState(1); // 1: info dasar, 2: tujuan, 3: info barang

  const [basic, setBasic] = useState({ title: "", description: "", returnToSender: false });
  const [recipients, setRecipients] = useState([{ name: "", location: "", notes: "" }]);
  const [items, setItems] = useState([{ name: "", type: "dokumen", description: "" }]);

  function addRecipient() {
    setRecipients((s) => [...s, { name: "", location: "", notes: "" }]);
  }

  function updateRecipient(idx, field, value) {
    setRecipients((s) => s.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  }

  function addItem() {
    setItems((s) => [...s, { name: "", type: "dokumen", description: "" }]);
  }

  function updateItem(idx, field, value) {
    setItems((s) => s.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function next() {
    setStep((s) => Math.min(3, s + 1));
  }

  function back() {
    setStep((s) => Math.max(1, s - 1));
  }

  function submit() {
    // For now, just log the payload. Replace with actual submit logic.
    console.log({ basic, recipients, items });
    alert("Permintaan pengiriman dibuat (lihat console)");
  }

  return (
    <div className="d-flex flex-column vh-100 bg-light position-relative">
      {/* HEADER */}
      <header className="bg-white border-bottom p-3 d-flex align-items-center sticky-top z-3">
        <ArrowLeft size={24} className="text-dark me-3 cursor-pointer" />
        <h5 className="mb-0 fw-bold">Buat Pengiriman Baru</h5>
      </header>

      {/* STEPPER */}
      <div className="px-3 py-3">
        <div className="d-flex align-items-center justify-content-between">
          {[1, 2, 3].map((n) => (
            <div key={n} className="d-flex align-items-center" style={{ flex: 1 }}>
              <div
                className={`rounded-circle d-inline-flex align-items-center justify-content-center me-2 ${
                  step === n
                    ? "border border-2 border-primary text-primary"
                    : step > n
                      ? "bg-primary text-white"
                      : "border"
                }`}
                style={{ width: 34, height: 34 }}
              >
                {n}
              </div>
              <div
                className={`small ${step === n ? "text-primary" : step > n ? "text-muted" : "text-muted"}`}
              >
                {n === 1 ? "Informasi Dasar" : n === 2 ? "Tujuan Pengiriman" : "Informasi Barang"}
              </div>
              {n < 3 && (
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: step > n ? "#0d6efd" : "#e9ecef",
                    marginLeft: 12,
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* FORM AREA */}
      <main className="flex-grow-1 overflow-auto p-3 p-md-4 pb-5 mb-5">
        {step === 1 && (
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-3">
              <h6 className="fw-bold mb-3">Informasi Dasar</h6>
              <Form.Group className="mb-3">
                <Form.Control
                  placeholder="Judul Pengiriman"
                  value={basic.title}
                  onChange={(e) => setBasic((b) => ({ ...b, title: e.target.value }))}
                  className="rounded-3"
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Control
                  as="textarea"
                  rows={4}
                  placeholder="Deskripsi"
                  value={basic.description}
                  onChange={(e) => setBasic((b) => ({ ...b, description: e.target.value }))}
                  className="rounded-3"
                />
              </Form.Group>

              <Form.Group className="mb-3 d-flex align-items-center justify-content-between border rounded-3 p-2">
                <div className="small">Kembali ke pengirim?</div>
                <Form.Check
                  type="switch"
                  id="returnToSender"
                  checked={basic.returnToSender}
                  onChange={(e) => setBasic((b) => ({ ...b, returnToSender: e.target.checked }))}
                />
              </Form.Group>
            </Card.Body>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-3">
              <h6 className="fw-bold mb-3">Tujuan Pengiriman</h6>
              {recipients.map((r, idx) => (
                <div key={idx} className="mb-4">
                  <div className="small text-muted mb-2">Tujuan {idx + 1}</div>
                  <Form.Control
                    placeholder="Nama Penerima"
                    value={r.name}
                    onChange={(e) => updateRecipient(idx, "name", e.target.value)}
                    className="rounded-3 mb-2"
                  />
                  <Form.Control
                    placeholder="Lokasi Penerima"
                    value={r.location}
                    onChange={(e) => updateRecipient(idx, "location", e.target.value)}
                    className="rounded-3 mb-2"
                  />
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Catatan"
                    value={r.notes}
                    onChange={(e) => updateRecipient(idx, "notes", e.target.value)}
                    className="rounded-3"
                  />
                  {idx < recipients.length - 1 && <hr className="my-3" />}
                </div>
              ))}

              <div className="d-flex justify-content-end">
                <Button variant="primary" size="sm" onClick={addRecipient}>
                  Tambah Penerima Baru
                </Button>
              </div>
            </Card.Body>
          </Card>
        )}

        {step === 3 && (
          <Card className="border-0 shadow-sm rounded-4 mb-4">
            <Card.Body className="p-3">
              <h6 className="fw-bold mb-3">Informasi Barang</h6>
              {items.map((it, idx) => (
                <div key={idx} className="mb-4">
                  <div className="small text-muted mb-2">Barang {idx + 1}</div>
                  <Form.Control
                    placeholder="Nama Barang"
                    value={it.name}
                    onChange={(e) => updateItem(idx, "name", e.target.value)}
                    className="rounded-3 mb-2"
                  />
                  <div className="mb-2">
                    <Form.Check
                      type="radio"
                      label="Dokumen"
                      name={`type-${idx}`}
                      id={`dokumen-${idx}`}
                      checked={it.type === "dokumen"}
                      onChange={() => updateItem(idx, "type", "dokumen")}
                    />
                    <Form.Check
                      type="radio"
                      label="Paket"
                      name={`type-${idx}`}
                      id={`paket-${idx}`}
                      checked={it.type === "paket"}
                      onChange={() => updateItem(idx, "type", "paket")}
                      className="mt-1"
                    />
                  </div>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Deskripsi"
                    value={it.description}
                    onChange={(e) => updateItem(idx, "description", e.target.value)}
                    className="rounded-3"
                  />
                  {idx < items.length - 1 && <hr className="my-3" />}
                </div>
              ))}

              <div className="d-flex justify-content-end">
                <Button variant="primary" size="sm" onClick={addItem}>
                  Tambah Barang
                </Button>
              </div>
            </Card.Body>
          </Card>
        )}
      </main>

      {/* STICKY BOTTOM BUTTON */}
      <div
        className="bg-white p-3 border-top position-fixed bottom-0 w-100 z-3"
        style={{ left: 0 }}
      >
        <div className="container px-0">
          <div className="d-flex gap-2">
            <Button
              variant="light"
              className="flex-grow-1 rounded-pill"
              onClick={back}
              disabled={step === 1}
            >
              Kembali
            </Button>

            {step < 3 ? (
              <Button variant="primary" className="flex-grow-1 rounded-pill" onClick={next}>
                Lanjut
              </Button>
            ) : (
              <Button variant="primary" className="flex-grow-1 rounded-pill" onClick={submit}>
                Buat Pengiriman
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

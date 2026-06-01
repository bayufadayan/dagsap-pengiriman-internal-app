import { useState } from "react";
import { Form } from "react-bootstrap";
import { ArrowLeft, Check, Plus, Trash2, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import { MyButton } from "@/components/ui/MyButton";
import { MyInputField, MyTextAreaField } from "@/components/ui/MyInputField";

const steps = ["Informasi", "Tujuan", "Barang", "Review"];

export default function CreateShipmentPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    title: "Dokumen Kontrak Finance",
    shipmentType: "Dokumen",
    description: "Pengiriman dokumen untuk proses approval finance.",
    isRoundTrip: true,
  });

  const [routes] = useState([
    { name: "Rina Finance", department: "Finance Department" },
    { name: "Dedi HRD", department: "Human Resource" },
  ]);

  const [items] = useState([
    { name: "Dokumen Kontrak Finance", type: "Dokumen" },
    { name: "Paket ATK Kantor", type: "Paket" },
  ]);

  function next() {
    setStep((current) => Math.min(current + 1, 4));
  }

  function back() {
    setStep((current) => Math.max(current - 1, 1));
  }

  return (
    <UserMobileLayout hideBottomNav>
      <div className="min-vh-100 d-flex flex-column bg-white">
        <header className="px-3 pt-3 pb-2 border-bottom">
          <div className="d-flex align-items-center justify-content-between">
            <button className="btn btn-link text-dark p-0" onClick={() => navigate(-1)}>
              <ArrowLeft size={22} />
            </button>

            <div className="text-center">
              <h1 className="h6 fw-bold mb-0">Buat Pengiriman</h1>
              <div className="small text-secondary">Langkah {step} dari 4</div>
            </div>

            <span style={{ width: 22 }} />
          </div>

          <div className="d-flex align-items-center mt-3">
            {steps.map((label, index) => {
              const number = index + 1;
              const active = step === number;
              const done = step > number;

              return (
                <div key={label} className="d-flex align-items-center flex-fill">
                  <div className="text-center flex-fill">
                    <div
                      className={[
                        "rounded-circle d-inline-flex align-items-center justify-content-center fw-bold small",
                        done || active ? "bg-primary text-white" : "bg-white border text-secondary",
                      ].join(" ")}
                      style={{ width: 28, height: 28 }}
                    >
                      {done ? <Check size={15} /> : number}
                    </div>
                    <div
                      className={`small mt-1 ${
                        active ? "text-primary fw-semibold" : "text-secondary"
                      }`}
                      style={{ fontSize: 11 }}
                    >
                      {label}
                    </div>
                  </div>

                  {number < steps.length && (
                    <div
                      className={done ? "bg-primary" : "bg-secondary-subtle"}
                      style={{ height: 2, width: 34 }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </header>

        <main className="flex-grow-1 overflow-auto p-3">
          {step === 1 && (
            <section>
              <h2 className="h5 fw-bold mb-1">Informasi Pengiriman</h2>
              <p className="small text-secondary mb-4">
                Isi data dasar sebelum menentukan tujuan dan barang.
              </p>

              <div className="d-flex flex-column gap-3">
                <MyInputField
                  label="Judul Pengiriman"
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
                />

                <div>
                  <label className="form-label small fw-semibold">Jenis Pengiriman</label>

                  <div className="row g-2">
                    {["Dokumen", "Paket", "Campuran"].map((type) => (
                      <div className="col" key={type}>
                        <button
                          type="button"
                          className={`btn w-100 rounded-3 ${
                            form.shipmentType === type ? "btn-primary" : "btn-light border"
                          }`}
                          onClick={() =>
                            setForm((current) => ({
                              ...current,
                              shipmentType: type,
                            }))
                          }
                        >
                          {type}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <MyTextAreaField
                  label="Deskripsi"
                  id="description"
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      description: e.target.value,
                    }))
                  }
                />

                <div className="d-flex justify-content-between align-items-center border rounded-4 p-3">
                  <div>
                    <div className="fw-semibold small">Kembali ke Pengirim</div>
                    <div className="small text-secondary">
                      Aktifkan jika barang perlu dikembalikan setelah selesai.
                    </div>
                  </div>

                  <Form.Check
                    type="switch"
                    checked={form.isRoundTrip}
                    onChange={(e) =>
                      setForm((current) => ({
                        ...current,
                        isRoundTrip: e.target.checked,
                      }))
                    }
                  />
                </div>

                {form.isRoundTrip && (
                  <div className="alert alert-primary small rounded-4 mb-0">
                    Pengiriman akan otomatis memiliki tujuan akhir kembali ke kamu.
                  </div>
                )}
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h2 className="h5 fw-bold mb-1">Tujuan Pengiriman</h2>
              <p className="small text-secondary mb-3">
                Tambahkan penerima sesuai urutan pengiriman.
              </p>

              <div className="input-group border rounded-4 overflow-hidden mb-3">
                <input
                  className="form-control border-0"
                  placeholder="Cari nama atau email penerima"
                />
                <button className="btn btn-light border-0">Cari</button>
              </div>

              <div className="border rounded-4 p-3 mb-3">
                <div className="small text-secondary fw-semibold mb-2">REKOMENDASI</div>

                {["Rina Finance", "Dedi HRD", "Sari Finance"].map((name) => (
                  <div key={name} className="d-flex align-items-center gap-3 py-2">
                    <div
                      className="rounded-circle bg-secondary-subtle"
                      style={{ width: 40, height: 40 }}
                    />
                    <div className="flex-grow-1">
                      <div className="fw-semibold small">{name}</div>
                      <div className="small text-secondary">
                        {name.toLowerCase().replace(" ", ".")}@dagsap.co.id
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm rounded-3">Tambah</button>
                  </div>
                ))}
              </div>

              <div className="small text-secondary fw-semibold mb-2">
                DAFTAR TUJUAN ({routes.length})
              </div>

              <div className="d-flex flex-column gap-2">
                {routes.map((route, index) => (
                  <div
                    key={route.name}
                    className="border rounded-4 p-3 d-flex align-items-center gap-3"
                  >
                    <span
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center small fw-bold"
                      style={{ width: 28, height: 28 }}
                    >
                      {index + 1}
                    </span>

                    <div className="flex-grow-1">
                      <div className="fw-semibold small">{route.name}</div>
                      <div className="small text-secondary">{route.department}</div>
                    </div>

                    <button className="btn btn-link text-danger p-0">
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>

              {form.isRoundTrip && (
                <div className="alert alert-primary small rounded-4 mt-3 mb-0">
                  Pengiriman akan kembali ke kamu setelah semua tujuan selesai.
                </div>
              )}
            </section>
          )}

          {step === 3 && (
            <section>
              <h2 className="h5 fw-bold mb-1">Barang / Dokumen</h2>
              <p className="small text-secondary mb-3">Tambahkan item yang akan dikirim.</p>

              <button className="btn btn-outline-primary border-dashed w-100 rounded-4 py-3 fw-semibold mb-3">
                <Plus size={18} className="me-1" />
                Tambah Barang / Dokumen
              </button>

              <div className="small text-secondary fw-semibold mb-2">
                DAFTAR ITEM ({items.length})
              </div>

              <div className="d-flex flex-column gap-2">
                {items.map((item) => (
                  <div key={item.name} className="border rounded-4 p-3">
                    <div className="d-flex gap-3">
                      <div
                        className="rounded-4 bg-primary-subtle text-primary d-flex align-items-center justify-content-center"
                        style={{ width: 52, height: 52 }}
                      >
                        <Package size={24} />
                      </div>

                      <div className="flex-grow-1">
                        <div className="fw-bold small">{item.name}</div>
                        <span className="badge bg-primary-subtle text-primary">{item.type}</span>
                        <p className="small text-secondary mb-0 mt-2">
                          Dokumen penting untuk proses approval finance.
                        </p>
                      </div>

                      <button className="btn btn-link text-danger p-0">
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 4 && (
            <section>
              <h2 className="h5 fw-bold mb-1">Review Pengiriman</h2>
              <p className="small text-secondary mb-3">
                Pastikan semua data sudah benar sebelum diajukan.
              </p>

              <div className="d-flex flex-column gap-3">
                <ReviewCard title="Informasi Pengiriman">
                  <ReviewRow label="Judul" value={form.title} />
                  <ReviewRow label="Jenis Pengiriman" value={form.shipmentType} />
                  <ReviewRow label="Deskripsi" value={form.description} />
                  <ReviewRow
                    label="Kembali ke Pengirim"
                    value={form.isRoundTrip ? "Ya" : "Tidak"}
                  />
                </ReviewCard>

                <ReviewCard title="Tujuan Pengiriman">
                  {routes.map((route, index) => (
                    <ReviewRow
                      key={route.name}
                      label={`${index + 1}. ${route.name}`}
                      value={route.department}
                    />
                  ))}
                  <ReviewRow label="Tujuan akhir" value="Kembali ke Bayu Fadayan" />
                </ReviewCard>

                <ReviewCard title="Barang / Dokumen">
                  {items.map((item, index) => (
                    <ReviewRow
                      key={item.name}
                      label={`${index + 1}. ${item.name}`}
                      value={item.type}
                    />
                  ))}
                </ReviewCard>

                <div className="alert alert-warning small rounded-4">
                  Setelah diajukan, pengiriman akan masuk ke status Menunggu Diproses dan perlu
                  diproses oleh admin.
                </div>
              </div>
            </section>
          )}
        </main>

        <footer className="bg-white border-top p-3">
          <div className="d-flex gap-2">
            <button
              className="btn btn-outline-primary rounded-3 flex-fill"
              onClick={back}
              disabled={step === 1}
            >
              Kembali
            </button>

            {step < 4 ? (
              <MyButton className="flex-fill" onClick={next}>
                {step === 1
                  ? "Lanjut ke Tujuan"
                  : step === 2
                    ? "Lanjut ke Barang"
                    : "Lanjut ke Review"}
              </MyButton>
            ) : (
              <MyButton className="flex-fill">Ajukan Pengiriman</MyButton>
            )}
          </div>
        </footer>
      </div>
    </UserMobileLayout>
  );
}

function ReviewCard({ title, children }) {
  return (
    <div className="border rounded-4 p-3 bg-white">
      <div className="d-flex justify-content-between mb-2">
        <h3 className="h6 fw-bold mb-0">{title}</h3>
        <button className="btn btn-link btn-sm p-0 text-decoration-none">Ubah</button>
      </div>
      {children}
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="row small py-1">
      <div className="col-5 text-secondary">{label}</div>
      <div className="col-7 fw-semibold">{value}</div>
    </div>
  );
}

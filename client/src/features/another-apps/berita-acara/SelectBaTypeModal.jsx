import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useNavigate } from "react-router-dom";

import { getAvailableBaTypes } from "./beritaAcaraApi";

export default function SelectBaTypeModal({ onClose }) {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const selected = types.find((type) => String(type.id) === selectedId);

  useEffect(() => {
    const controller = new AbortController();
    async function loadTypes() {
      setLoading(true);
      setError("");
      try {
        const data = await getAvailableBaTypes({ signal: controller.signal });
        if (!controller.signal.aborted) setTypes(data);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.response?.data?.message ?? "Daftar Type BA gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadTypes();
    return () => controller.abort();
  }, [retry]);

  function handleContinue(event) {
    event.preventDefault();
    if (!selected?.is_ready) return;
    const params = new URLSearchParams({ type_id: selectedId });
    navigate(`/apps/berita-acara/create?${params.toString()}`);
  }

  return (
    <Modal show centered onHide={onClose}>
      <form onSubmit={handleContinue}>
        <Modal.Header closeButton>
          <Modal.Title>Pilih Type Berita Acara</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted">Pilih Type Berita Acara yang ingin dibuat.</p>
          {error && (
            <div className="alert alert-danger" role="alert">
              <p className="mb-2">{error}</p>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => setRetry((value) => value + 1)}
              >
                Coba lagi
              </button>
            </div>
          )}
          <label className="form-label" htmlFor="ba-create-type">
            Type Berita Acara
          </label>
          <select
            id="ba-create-type"
            className="form-select"
            value={selectedId}
            disabled={loading || Boolean(error)}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            <option value="">{loading ? "Memuat Type..." : "Pilih Type"}</option>
            {types.map((type) => (
              <option key={type.id} value={String(type.id)}>
                {type.name} ({type.code})
              </option>
            ))}
          </select>
          {!loading && !error && types.length === 0 && (
            <p className="text-muted mt-2 mb-0">Belum ada Type BA yang aktif.</p>
          )}
          {selected && !selected.is_ready && (
            <div className="alert alert-warning mt-3 mb-0" role="status">
              {selected.reason ?? "Pengaturan Type belum lengkap."} Hubungi admin untuk melengkapi
              pengaturan.
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Batal
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || Boolean(error) || !selected?.is_ready}
          >
            Lanjut
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}

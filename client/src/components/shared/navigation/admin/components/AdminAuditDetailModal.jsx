import { useEffect, useState } from "react";
import { Modal, Spinner } from "react-bootstrap";

import formatDateTime from "@/utils/formatDateTime";

import { getAdminAuditLogById } from "../api/adminAuditApi";

export default function AdminAuditDetailModal({ logId, onClose }) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetail() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const result = await getAdminAuditLogById(logId, { signal: controller.signal });
        if (!controller.signal.aborted) setData(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMessage(error.response?.data?.message ?? "Detail aktivitas gagal dimuat.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadDetail();
    return () => controller.abort();
  }, [logId, retryCount]);

  return (
    <Modal show onHide={onClose} centered scrollable size="lg" aria-labelledby="admin-audit-detail-title">
      <Modal.Header closeButton>
        <Modal.Title id="admin-audit-detail-title">Detail aktivitas admin</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isLoading && (
          <p className="d-flex align-items-center gap-2" role="status">
            <Spinner size="sm" /> Memuat detail aktivitas...
          </p>
        )}
        {!isLoading && errorMessage && (
          <div role="alert">
            <p>{errorMessage}</p>
            <button className="btn btn-outline-primary" type="button" onClick={() => setRetryCount((value) => value + 1)}>
              Muat ulang
            </button>
          </div>
        )}
        {!isLoading && !errorMessage && data && (
          <div className="admin-activity__detail">
            <dl className="row mb-3">
              <dt className="col-sm-4">Waktu</dt>
              <dd className="col-sm-8">{formatDateTime(data.created_at)}</dd>
              <dt className="col-sm-4">Admin</dt>
              <dd className="col-sm-8">{data.actor?.name ?? data.actor_user_id}</dd>
              <dt className="col-sm-4">Mewakili</dt>
              <dd className="col-sm-8">{data.representedUser?.name ?? data.on_behalf_of_user_id ?? "Tidak ada"}</dd>
              <dt className="col-sm-4">Tindakan</dt>
              <dd className="col-sm-8">{data.action}</dd>
              <dt className="col-sm-4">Entitas</dt>
              <dd className="col-sm-8">{data.entity_type} · {data.entity_id}</dd>
              <dt className="col-sm-4">Alasan</dt>
              <dd className="col-sm-8">{data.reason || "Tidak diperlukan"}</dd>
            </dl>
            {[
              ["Sebelum perubahan", data.before_data],
              ["Sesudah perubahan", data.after_data],
              ["Informasi tambahan", data.metadata],
            ].filter(([, value]) => value != null).map(([title, value]) => (
              <section key={title} className="mb-3">
                <h3 className="h6">{title}</h3>
                <pre className="admin-activity__json">{JSON.stringify(value, null, 2)}</pre>
              </section>
            ))}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Tutup</button>
      </Modal.Footer>
    </Modal>
  );
}

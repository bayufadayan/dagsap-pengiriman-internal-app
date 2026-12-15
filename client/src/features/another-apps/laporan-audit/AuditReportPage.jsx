import "../berita-acara/BeritaAcaraPage.css";

import { ClipboardCheck, FilePlus2, FileText, Search } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import ShipmentLocationSelect from "@/components/shared/create-shipment-modal/ShipmentLocationSelect";
import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";

import { createAuditRecord, getAuditRecords, getAuditTypes } from "./auditReportApi";

export default function AuditReportPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const roles =
    user?.apps?.find((app) => app.code === "branch_audit_reports" && app.access)?.roles ?? [];
  const canAudit = roles.includes("auditor");
  const canReview = roles.includes("pic_auditor");
  const hasPicRole = roles.some((role) => role !== "auditor");
  const tabs = [
    ...(canAudit ? [{ id: "mine", label: "Laporan Saya" }] : []),
    ...(hasPicRole ? [{ id: "responses", label: "Perlu Tanggapan" }] : []),
    ...(canReview ? [{ id: "reviews", label: "Perlu Review" }] : []),
    ...(roles.length ? [{ id: "history", label: "Riwayat" }] : []),
  ];
  const requestedTab = searchParams.get("tab");
  const activeTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab : tabs[0]?.id;
  const [records, setRecords] = useState([]);
  const [location, setLocation] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectType, setSelectType] = useState(false);
  const [types, setTypes] = useState([]);
  const [typeId, setTypeId] = useState("");
  const [typeLoading, setTypeLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [typeError, setTypeError] = useState("");

  useEffect(() => {
    if (!activeTab || (activeTab === "history" && !location)) return undefined;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getAuditRecords(
          activeTab,
          activeTab === "history" ? location.id : null,
          { signal: controller.signal },
        );
        if (!controller.signal.aborted) setRecords(data);
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Laporan audit gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [activeTab, location]);

  async function openTypeModal() {
    setSelectType(true);
    setTypeLoading(true);
    setTypeError("");
    setTypeId("");
    try {
      setTypes(await getAuditTypes());
    } catch (requestError) {
      setTypeError(requestError.response?.data?.message ?? "Type audit gagal dimuat.");
    } finally {
      setTypeLoading(false);
    }
  }

  async function create(event) {
    event.preventDefault();
    setSaving(true);
    setTypeError("");
    try {
      const record = await createAuditRecord(Number(typeId));
      navigate(`/apps/laporan-audit/${record.id}`);
    } catch (requestError) {
      setTypeError(requestError.response?.data?.message ?? "Draft laporan gagal dibuat.");
    } finally {
      setSaving(false);
    }
  }

  const labels = {
    DRAFT: "Draft",
    WAITING_RESPONSE: "Menunggu Tanggapan PIC",
    WAITING_REVIEW: "Menunggu Review",
    WAITING_FINAL_SUBMIT: "Menunggu Final Submit",
    COMPLETED: "Selesai",
  };
  const rows = records.filter((record) =>
    `${record.type?.name ?? ""} ${record.location?.name ?? ""} ${record.id}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <div className="ba-dashboard">
      <PageHeader
        title="Laporan Audit"
        description="Kelola dan pantau laporan audit cabang."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Laporan Audit" },
        ]}
      />
      {!roles.length ? (
        <div className="alert alert-secondary">Anda belum memiliki akses laporan audit.</div>
      ) : (
        <>
          <div className="ba-dashboard__tabs" role="tablist" aria-label="Daftar laporan audit">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => {
                  const params = new URLSearchParams(searchParams);
                  params.set("tab", tab.id);
                  setSearchParams(params);
                  setRecords([]);
                  setQuery("");
                }}
              >
                <FileText size={17} aria-hidden="true" />
                {tab.label}
              </button>
            ))}
          </div>
          <section className="ba-dashboard__panel">
            {activeTab === "history" && (
              <div className="mb-3">
                <label className="form-label">Cabang/Depo</label>
                <ShipmentLocationSelect
                  value={location}
                  onChange={(value) => {
                    setLocation(value);
                    setRecords([]);
                  }}
                />
              </div>
            )}
            <div className="ba-dashboard__toolbar">
              <label className="ba-dashboard__search">
                <span className="visually-hidden">Cari laporan audit</span>
                <div>
                  <Search size={17} aria-hidden="true" />
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Cari type atau lokasi"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
              </label>
              {canAudit && (
                <button type="button" className="ba-dashboard__create" onClick={openTypeModal}>
                  <FilePlus2 size={20} aria-hidden="true" />
                  Buat Laporan Audit
                </button>
              )}
            </div>
            {error ? (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            ) : loading ? (
              <div className="ba-dashboard__empty" role="status">
                Memuat laporan...
              </div>
            ) : activeTab === "history" && !location ? (
              <div className="ba-dashboard__empty">Pilih cabang/depo untuk melihat riwayat.</div>
            ) : rows.length === 0 ? (
              <div className="ba-dashboard__empty">Belum ada laporan.</div>
            ) : (
              <div className="ba-dashboard__list">
                {rows.map((record) => (
                  <article className="ba-dashboard__card" key={record.id}>
                    <div className="ba-dashboard__card-header">
                      <div className="ba-dashboard__card-main">
                        <span className="ba-dashboard__icon">
                          <ClipboardCheck size={20} />
                        </span>
                        <div>
                          <span className="ba-dashboard__description">
                            {record.type?.name ?? "Laporan Audit"}
                          </span>
                          <h3>{record.location?.name ?? "Lokasi belum diisi"}</h3>
                        </div>
                      </div>
                      <Link
                        className="btn btn-sm btn-outline-primary"
                        to={`/apps/laporan-audit/${record.id}`}
                      >
                        Lihat Laporan
                      </Link>
                    </div>
                    <div className="ba-dashboard__card-footer">
                      <span className="ba-dashboard__creator">
                        {labels[record.status] ?? record.status}
                      </span>
                      <p className="ba-dashboard__date">
                        {record.start_visit_date
                          ? `${record.start_visit_date} – ${record.end_visit_date ?? "..."}`
                          : "Periode belum diisi"}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
      {selectType && (
        <Modal show centered onHide={saving ? undefined : () => setSelectType(false)}>
          <form onSubmit={create}>
            <Modal.Header closeButton={!saving}>
              <Modal.Title>Buat Laporan Audit</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {typeError && (
                <div className="alert alert-danger" role="alert">
                  {typeError}
                </div>
              )}
              <label htmlFor="audit-type" className="form-label">
                Tujuan Kunjungan
              </label>
              <select
                id="audit-type"
                className="form-select"
                value={typeId}
                required
                disabled={typeLoading || saving}
                onChange={(event) => setTypeId(event.target.value)}
              >
                <option value="">{typeLoading ? "Memuat type..." : "Pilih type audit"}</option>
                {types.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={saving}
                onClick={() => setSelectType(false)}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || typeLoading || !typeId}
              >
                {saving ? "Membuat draft..." : "Lanjut"}
              </button>
            </Modal.Footer>
          </form>
        </Modal>
      )}
    </div>
  );
}

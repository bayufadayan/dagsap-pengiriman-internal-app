import "./BeritaAcaraPage.css";

import { ClipboardCheck, Eye, FilePlus2, FileText, History, Info, Search, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";

import { getAvailableBaTypes, getBeritaAcaraRecords } from "./beritaAcaraApi";
import SelectBaTypeModal from "./SelectBaTypeModal";

const DEFAULT_BA_TYPE_CODE = "BA-001";
const statusLabels = {
  draft: "Draft",
  pending: "Menunggu Verifikasi",
  approved: "Selesai",
  rejected: "Ditolak",
  revision_requested: "Perlu Revisi",
};
const verificationLabels = {
  pending: "Perlu Verifikasi",
  approved: "Disetujui",
  rejected: "Ditolak",
  revision_requested: "Menunggu Revisi",
};

export default function BeritaAcaraPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const app = user?.apps?.find((item) => item.code === "berita_acara" && item.access);
  const canCreate = app?.roles?.includes("creator") ?? false;
  const canVerify = app?.roles?.includes("verificator") ?? false;
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab =
    canVerify && (!canCreate || searchParams.get("tab") === "verification")
      ? "verification"
      : "mine";
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState(activeTab === "verification" ? "pending" : "all");
  const [selected, setSelected] = useState(null);
  const [showVerificationHistory, setShowVerificationHistory] = useState(false);
  const [selectType, setSelectType] = useState(false);
  const [openingCreate, setOpeningCreate] = useState(false);
  const [createError, setCreateError] = useState("");
  const [myBeritaAcara, setMyBeritaAcara] = useState([]);
  const [verificationBeritaAcara, setVerificationBeritaAcara] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!canCreate && !canVerify) return undefined;
    const controller = new AbortController();
    async function loadRecords() {
      setLoading(true);
      setError("");
      try {
        const [mine, verification] = await Promise.all([
          canCreate ? getBeritaAcaraRecords("mine", { signal: controller.signal }) : [],
          canVerify ? getBeritaAcaraRecords("verification", { signal: controller.signal }) : [],
        ]);
        if (controller.signal.aborted) return;
        setMyBeritaAcara(
          mine.map((record) => ({
            id: record.id,
            recordId: record.id,
            number: record.ba_number ?? "Nomor belum tersedia",
            title: record.type?.name ?? "Berita Acara",
            date: record.created_at?.slice(0, 10) ?? "",
            pendingPic: record.pending_verificator,
            status: record.status === "approved" ? "completed" : record.status,
            statusLabel:
              record.status === "pending" && record.pending_verificator
                ? `${statusLabels.pending} · ${record.pending_verificator}`
                : statusLabels[record.status] ?? record.status,
          })),
        );
        setVerificationBeritaAcara(
          verification.map((approval) => ({
            id: approval.id,
            recordId: approval.record.id,
            number: approval.record.ba_number ?? "Nomor belum tersedia",
            title: approval.record.type?.name ?? "Berita Acara",
            date: approval.record.created_at?.slice(0, 10) ?? "",
            creator: approval.record.creator?.name ?? "-",
            stepLabel: approval.step?.label ?? "Verifikasi",
            status: approval.status,
            decidedAt: approval.decided_at,
            statusLabel:
              approval.status === "rejected" && !approval.decided_at
                ? "Ditolak otomatis"
                : verificationLabels[approval.status] ?? approval.status,
          })),
        );
      } catch (requestError) {
        if (!controller.signal.aborted)
          setError(requestError.response?.data?.message ?? "Daftar berita acara gagal dimuat.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadRecords();
    return () => controller.abort();
  }, [canCreate, canVerify, refresh]);
  const pendingCount = verificationBeritaAcara.filter((item) => item.status === "pending").length;
  const verificationHistory = verificationBeritaAcara
    .filter((item) => item.decidedAt && ["approved", "rejected"].includes(item.status))
    .sort((first, second) => new Date(second.decidedAt) - new Date(first.decidedAt));
  const isVerification = activeTab === "verification";
  const rows = (isVerification ? verificationBeritaAcara : myBeritaAcara).filter(
    (item) =>
      (!date || item.date === date) &&
      (status === "all" ||
        (status === "processed"
          ? Boolean(item.decidedAt)
          : item.status === status)) &&
      `${item.number} ${item.title} ${item.creator ?? ""} ${item.pendingPic ?? ""}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  function changeTab(tab) {
    const next = new URLSearchParams(searchParams);
    next.set("tab", tab);
    setSearchParams(next);
    setQuery("");
    setDate("");
    setStatus(tab === "verification" ? "pending" : "all");
    setCreateError("");
  }

  async function openCreatePage() {
    if (DEFAULT_BA_TYPE_CODE === null) {
      setCreateError("");
      setSelectType(true);
      return;
    }
    setOpeningCreate(true);
    setCreateError("");
    try {
      const types = await getAvailableBaTypes();
      const type = types.find((item) => item.code === DEFAULT_BA_TYPE_CODE);
      if (!type) {
        setCreateError(
          `Type ${DEFAULT_BA_TYPE_CODE} tidak ditemukan atau belum aktif. Hubungi admin.`,
        );
        return;
      }
      if (!type.is_ready) {
        setCreateError(`${type.reason ?? "Pengaturan Type belum lengkap."} Hubungi admin.`);
        return;
      }
      const params = new URLSearchParams({ type_id: String(type.id) });
      navigate(`/apps/berita-acara/create?${params.toString()}`);
    } catch (requestError) {
      setCreateError(requestError.response?.data?.message ?? "Type Berita Acara gagal dimuat.");
    } finally {
      setOpeningCreate(false);
    }
  }

  return (
    <div className="ba-dashboard">
      <PageHeader
        title="Berita Acara"
        description="Kelola dan pantau berita acara Anda."
        breadcrumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "Aplikasi Lain", to: "/apps" },
          { label: "Berita Acara" },
        ]}
        backLabel="Kembali"
        onBack={() => window.history.back()}
      />
      {!canCreate && !canVerify ? (
        <div className="alert alert-secondary">Anda belum memiliki role Berita Acara.</div>
      ) : (
        <>
          {canCreate && canVerify && (
            <div className="ba-dashboard__tabs" role="tablist" aria-label="Daftar Berita Acara">
              <button
                type="button"
                role="tab"
                id="ba-tab-mine"
                aria-selected={!isVerification}
                aria-controls="ba-dashboard-panel"
                className={!isVerification ? "active" : ""}
                onClick={() => changeTab("mine")}
              >
                <FileText size={17} aria-hidden="true" /> BA Saya
              </button>
              <button
                type="button"
                role="tab"
                id="ba-tab-verification"
                aria-selected={isVerification}
                aria-controls="ba-dashboard-panel"
                className={isVerification ? "active" : ""}
                onClick={() => changeTab("verification")}
              >
                <ClipboardCheck size={17} aria-hidden="true" /> Perlu Verifikasi{" "}
                {!loading && !error && <span className="ba-dashboard__count">{pendingCount}</span>}
              </button>
            </div>
          )}
          <section
            id="ba-dashboard-panel"
            role={canCreate && canVerify ? "tabpanel" : undefined}
            aria-labelledby={canCreate && canVerify ? `ba-tab-${activeTab}` : undefined}
            className="ba-dashboard__panel"
          >
            <div className="ba-dashboard__filters">
              <label>
                <span className="visually-hidden">Status</span>
                <select
                  className="form-select"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">
                    {isVerification ? "Perlu Verifikasi" : "Menunggu Verifikasi"}
                  </option>
                  <option value="revision_requested">{isVerification ? "Menunggu Revisi" : "Perlu Revisi"}</option>
                  {isVerification ? (
                    <option value="processed">Sudah Diproses</option>
                  ) : (
                    <>
                      <option value="completed">Selesai</option>
                      <option value="draft">Draft</option>
                      <option value="rejected">Ditolak</option>
                    </>
                  )}
                </select>
              </label>
              <label>
                <span className="visually-hidden">Tanggal</span>
                <input
                  className="form-control"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </label>
            </div>
            <div className="ba-dashboard__toolbar">
              <label className="ba-dashboard__search">
                <span className="visually-hidden">Cari Berita Acara</span>
                <div>
                  <Search size={17} aria-hidden="true" />
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Cari nomor atau judul BA"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
              </label>
              {isVerification ? (
                !loading &&
                !error && (
                  <div className="ba-dashboard__verification-actions">
                    <span className="ba-dashboard__pending">{pendingCount} perlu verifikasi</span>
                    <button
                      type="button"
                      className="ba-dashboard__history-button"
                      onClick={() => setShowVerificationHistory(true)}
                    >
                      <History size={16} aria-hidden="true" /> Riwayat verifikasi
                    </button>
                  </div>
                )
              ) : (
                <button
                  type="button"
                  className="ba-dashboard__create"
                  onClick={openCreatePage}
                  disabled={openingCreate}
                >
                  <FilePlus2 size={21} strokeWidth={2.25} aria-hidden="true" />
                  {openingCreate ? "Memuat Type..." : "Buat Berita Acara"}
                </button>
              )}
            </div>
            {createError && (
              <div className="alert alert-danger" role="alert">
                {createError}
              </div>
            )}
            <div className="ba-dashboard__list">
              {loading ? (
                <div className="ba-dashboard__empty" role="status">
                  Memuat berita acara...
                </div>
              ) : error ? (
                <div className="alert alert-danger" role="alert">
                  {error}{" "}
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger ms-2"
                    onClick={() => setRefresh((value) => value + 1)}
                  >
                    Coba lagi
                  </button>
                </div>
              ) : rows.length ? (
                rows.map((item) => (
                  <article
                    className={`ba-dashboard__card ba-dashboard__card--${item.status}`}
                    key={item.id}
                  >
                    <div className="ba-dashboard__card-header">
                      <div className="ba-dashboard__card-main">
                        <span className="ba-dashboard__icon">
                          <FileText size={20} aria-hidden="true" />
                        </span>
                        <div>
                          <span className="ba-dashboard__description">{item.title}</span>
                          <h3>{item.number}</h3>
                        </div>
                      </div>
                      <div className="ba-dashboard__card-actions">
                        <button
                          type="button"
                          className="ba-dashboard__view"
                          onClick={() =>
                            navigate(`/apps/berita-acara/${item.recordId}`, {
                              state: { from: `${location.pathname}${location.search}` },
                            })
                          }
                        >
                          <Eye size={16} aria-hidden="true" />
                          Lihat BA
                        </button>
                        <button
                          type="button"
                          className="ba-dashboard__info"
                          aria-label={`Informasi ${item.number}`}
                          title="Informasi BA"
                          onClick={() => setSelected(item)}
                        >
                          <Info size={19} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="ba-dashboard__card-footer">
                      <div className="ba-dashboard__footer-meta">
                        {isVerification && (
                          <span className="ba-dashboard__creator">
                            <UserRound size={15} aria-hidden="true" /> Dibuat oleh {item.creator}
                          </span>
                        )}
                        <span
                          className={`ba-dashboard__status ba-dashboard__status--${item.status}`}
                        >
                          {item.statusLabel}
                        </span>
                      </div>
                      <p className="ba-dashboard__date">
                        Dibuat pada{" "}
                        {item.date
                          ? new Intl.DateTimeFormat("id-ID", {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                              timeZone: "UTC",
                            }).format(new Date(`${item.date}T00:00:00Z`))
                          : "-"}
                      </p>
                    </div>
                  </article>
                ))
              ) : (
                <div className="ba-dashboard__empty">Tidak ada berita acara yang sesuai.</div>
              )}
            </div>
          </section>
        </>
      )}
      {selectType && <SelectBaTypeModal onClose={() => setSelectType(false)} />}
      <Modal
        show={showVerificationHistory}
        centered
        size="lg"
        onHide={() => setShowVerificationHistory(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>Riwayat Verifikasi</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {verificationHistory.length ? (
            <ul className="ba-dashboard__history-list">
              {verificationHistory.map((item) => (
                <li key={item.id} className="ba-dashboard__history-item">
                  <div>
                    <strong>{item.number}</strong>
                    <span>{item.title}</span>
                    <small>Tahap {item.stepLabel}</small>
                    <small>Dibuat oleh {item.creator}</small>
                    <small>
                      Diproses {new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(item.decidedAt))}
                    </small>
                  </div>
                  <span className={`ba-dashboard__status ba-dashboard__status--${item.status}`}>
                    {verificationLabels[item.status] ?? item.status}
                  </span>
                  <button
                    type="button"
                    className="ba-dashboard__view"
                    onClick={() => {
                      setShowVerificationHistory(false);
                      navigate(`/apps/berita-acara/${item.recordId}`, {
                        state: { from: `${location.pathname}${location.search}` },
                      });
                    }}
                  >
                    <Eye size={16} aria-hidden="true" /> Lihat BA
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="ba-dashboard__empty">
              Belum ada BA yang pernah kamu verifikasi.
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setShowVerificationHistory(false)}
          >
            Tutup
          </button>
        </Modal.Footer>
      </Modal>
      {selected && (
        <Modal show centered onHide={() => setSelected(null)}>
          <Modal.Header closeButton>
            <Modal.Title>Detail Berita Acara</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <dl className="ba-dashboard__details">
              <dt>Nomor BA</dt>
              <dd>{selected.number}</dd>
              <dt>Judul</dt>
              <dd>{selected.title}</dd>
              <dt>Tanggal</dt>
              <dd>{selected.date}</dd>
              {selected.creator && (
                <>
                  <dt>Pembuat</dt>
                  <dd>{selected.creator}</dd>
                </>
              )}
              {selected.location && (
                <>
                  <dt>Lokasi</dt>
                  <dd>{selected.location}</dd>
                </>
              )}
              <dt>Status</dt>
              <dd>{selected.statusLabel}</dd>
            </dl>
          </Modal.Body>
          <Modal.Footer>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setSelected(null)}
            >
              Tutup
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}

import {
  CheckCircle2,
  LoaderCircle,
  MessageSquareWarning,
  X,
  XCircle,
} from "lucide-react";
import { useState } from "react";

import InfoRow from "@/components/shared/InfoRow";
import ModalShell from "@/components/shared/ModalShell";
import axiosInstance from "@/lib/api/axiosInstance";

import styles from "../PicManageBoxPage.module.css";

function formatDateTime(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || "Pengajuan gagal diproses.";
}

export default function PickupCancellationPanel({ requests = [], onReviewed }) {
  const [reviewTarget, setReviewTarget] = useState(null);
  const [decision, setDecision] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (requests.length === 0) return null;

  function openReview(request, nextDecision) {
    setReviewTarget(request);
    setDecision(nextDecision);
    setReviewNotes("");
    setErrorMessage("");
  }

  function closeReview() {
    if (isSubmitting) return;
    setReviewTarget(null);
    setDecision("");
    setReviewNotes("");
    setErrorMessage("");
  }

  async function submitReview() {
    if (!reviewTarget?.id || !decision || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await axiosInstance.patch(`/driver-trips/cancellation-requests/${reviewTarget.id}/review`, {
        decision,
        review_notes: reviewNotes.trim() || null,
      });

      const reviewedDecision = decision;
      setReviewTarget(null);
      setDecision("");
      setReviewNotes("");
      await onReviewed?.(reviewedDecision);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const isApprove = decision === "approved";

  return (
    <>
      <section className={styles.cancellationPanel}>
        <div className={styles.asideTitleRow}>
          <div className={styles.cancellationIcon}>
            <MessageSquareWarning size={17} />
          </div>
          <div>
            <h2>Pengajuan Pembatalan</h2>
            <p>{requests.length} pickup menunggu review</p>
          </div>
        </div>

        <div className={styles.cancellationList}>
          {requests.map((request) => (
            <article key={request.id} className={styles.cancellationItem}>
              <div className={styles.cancellationMeta}>
                <div>
                  <strong>{request.driver?.name || "Driver"}</strong>
                  <span>{request.box?.name?.trim() || request.box?.code || "Box"}</span>
                  {request.box?.name?.trim() && request.box?.code && <small>{request.box.code}</small>}
                </div>
                <small>{formatDateTime(request.requested_at)}</small>
              </div>

              <p>{request.reason || "Tidak ada alasan."}</p>

              <div className={styles.cancellationActions}>
                <button type="button" onClick={() => openReview(request, "rejected")}>
                  <XCircle size={14} /> Tolak
                </button>
                <button type="button" onClick={() => openReview(request, "approved")}>
                  <CheckCircle2 size={14} /> Setujui
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {reviewTarget && (
        <ModalShell maxWidth={500} onClose={isSubmitting ? undefined : closeReview}>
          <div className={styles.cancellationModal}>
            <header>
              <div className={isApprove ? styles.reviewApproveIcon : styles.reviewRejectIcon}>
                {isApprove ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              </div>
              <div>
                <h2>{isApprove ? "Setujui Pembatalan Pickup?" : "Tolak Pembatalan Pickup?"}</h2>
                <p>
                  {isApprove
                    ? "Assignment driver akan dilepas dan box dapat ditugaskan kembali."
                    : "Driver dapat melanjutkan pickup setelah pengajuan ditolak."}
                </p>
              </div>
              <button type="button" onClick={closeReview} disabled={isSubmitting} aria-label="Tutup modal">
                <X size={17} />
              </button>
            </header>

            <div className={styles.cancellationReviewDetails}>
              <InfoRow label="DRIVER" value={reviewTarget.driver?.name} />
              <InfoRow label="BOX" value={reviewTarget.box?.code} />
              <div>
                <span>ALASAN DRIVER</span>
                <p>{reviewTarget.reason || "Tidak ada alasan."}</p>
              </div>
            </div>

            <label htmlFor="pickup-cancellation-review-notes">CATATAN PIC (OPSIONAL)</label>
            <textarea
              id="pickup-cancellation-review-notes"
              value={reviewNotes}
              onChange={(event) => setReviewNotes(event.target.value)}
              rows={3}
              maxLength={1000}
              disabled={isSubmitting}
              placeholder="Tambahkan penjelasan keputusan untuk driver."
            />

            {errorMessage && <div className={styles.cancellationError}>{errorMessage}</div>}

            <footer>
              <button type="button" onClick={closeReview} disabled={isSubmitting}>Kembali</button>
              <button
                type="button"
                onClick={submitReview}
                disabled={isSubmitting}
                className={isApprove ? styles.reviewApproveButton : styles.reviewRejectButton}
              >
                {isSubmitting ? <LoaderCircle size={15} className="spin" /> : isApprove ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                Konfirmasi
              </button>
            </footer>
          </div>
        </ModalShell>
      )}
    </>
  );
}

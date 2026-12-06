import "./AdminUpdateActions.css";

import { useId, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { Link, useNavigate } from "react-router-dom";

import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";
import { setAccessToken } from "@/lib/api/client";

import {
  cancelUpdateSchedule,
  deleteUpdate,
  publishUpdate,
  stopUpdateModal,
  withdrawUpdate,
} from "../api/updatesApi";
import { trapUpdateDialogFocus } from "../helper/updateDialogFocus";
import {
  fromWibInput,
  getEffectiveState,
  getUpdateError,
  toWibInput,
} from "../helper/updatesHelper";

export default function AdminUpdateActions({ update, onChanged }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const titleId = useId();
  const descriptionId = useId();
  const [action, setAction] = useState(null);
  const [schedule, setSchedule] = useState(() => toWibInput(update.publish_at));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const savingRef = useRef(false);
  const state = getEffectiveState(update);
  const actions = {
    publish: {
      title: "Publikasikan sekarang?",
      message:
        "Pembaruan akan langsung terlihat oleh role yang ditargetkan. Setelah tayang, versi dan audience tidak dapat diubah, serta record tidak dapat dihapus.",
      button: "Ya, publikasikan",
    },
    schedule: {
      title: "Jadwalkan pembaruan",
      message:
        "Pembaruan akan tersedia bagi penerima saat waktu WIB berikut tercapai, tanpa pengiriman popup langsung ke sesi yang sedang terbuka.",
      button: "Konfirmasi jadwal",
    },
    cancel: {
      title: "Batalkan jadwal?",
      message:
        "Pembaruan kembali menjadi draft dan waktu publikasi dikosongkan. Konten tetap tersimpan.",
      button: "Ya, batalkan jadwal",
    },
    withdraw: {
      title: "Tarik pembaruan?",
      message:
        "Pembaruan tidak akan muncul lagi pada halaman Pembaruan dan announcement pengguna. Tindakan ini tidak dapat dibatalkan.",
      button: "Ya, tarik pembaruan",
    },
    stopModal: {
      title: "Berhenti tampilkan pengumuman?",
      message: "Modal tidak akan tampil lagi. Pembaruan tetap tersedia di halaman Pembaruan SPID.",
      button: "Ya, berhenti tampilkan",
    },
    delete: {
      title: "Hapus draft permanen?",
      message:
        "Draft beserta kontennya akan dihapus permanen. Nomor yang hanya pernah dipakai draft ini boleh digunakan kembali oleh backend.",
      button: "Ya, hapus draft",
    },
  };
  function open(next) {
    setError("");
    setConflict(false);
    setAction(next);
  }
  function close() {
    if (!savingRef.current) setAction(null);
  }
  async function confirm(event) {
    event.preventDefault();
    if (savingRef.current) return;
    const date = action === "schedule" ? fromWibInput(schedule) : null;
    if (action === "schedule" && (!date || new Date(date).getTime() <= Date.now())) {
      setError("Pilih tanggal dan jam mendatang dalam WIB.");
      return;
    }
    savingRef.current = true;
    setSaving(true);
    setError("");
    try {
      let saved;
      if (action === "publish" || action === "schedule")
        saved = await publishUpdate(update.id, date);
      else if (action === "cancel") saved = await cancelUpdateSchedule(update.id);
      else if (action === "withdraw") saved = await withdrawUpdate(update.id);
      else if (action === "stopModal") saved = await stopUpdateModal(update.id);
      else if (action === "delete") await deleteUpdate(update.id);
      showToast({
        message:
          action === "delete" ? "Draft berhasil dihapus." : "Status pembaruan berhasil diperbarui.",
        variant: "success",
      });
      setAction(null);
      if (action === "delete") navigate("/admin/updates", { replace: true });
      else onChanged(saved);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setAccessToken(null);
        setUser(null);
        return;
      }
      setError(getUpdateError(requestError));
      setConflict(requestError.response?.status === 409);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  return (
    <div className="admin-update-actions">
      {state !== "withdrawn" && (
        <Link className="btn btn-outline-primary" to={`/admin/updates/${update.id}/edit`}>
          {state === "published" ? "Koreksi pembaruan" : "Edit pembaruan"}
        </Link>
      )}
      {state === "draft" && (
        <>
          <button className="btn btn-primary" type="button" onClick={() => open("publish")}>
            Publikasikan sekarang
          </button>
          <button
            className="btn btn-outline-primary"
            type="button"
            onClick={() => open("schedule")}
          >
            Jadwalkan
          </button>
          <button className="btn btn-outline-danger" type="button" onClick={() => open("delete")}>
            Hapus draft
          </button>
        </>
      )}
      {state === "scheduled" && (
        <button className="btn btn-outline-secondary" type="button" onClick={() => open("cancel")}>
          Batalkan jadwal
        </button>
      )}
      {state === "published" && (
        <>
          {!update.modal_stopped_at && (
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => open("stopModal")}
            >
              Berhenti tampilkan
            </button>
          )}
          {update.modal_stopped_at && <p className="mb-0">Modal pengumuman telah dihentikan.</p>}
          <button className="btn btn-outline-danger" type="button" onClick={() => open("withdraw")}>
            Tarik pembaruan
          </button>
        </>
      )}
      {state === "withdrawn" && (
        <p className="mb-0">Pembaruan telah ditarik dan hanya dapat dibaca.</p>
      )}
      {action && (
        <Modal
          onKeyDown={trapUpdateDialogFocus}
          show
          onHide={close}
          keyboard={!saving}
          backdrop={saving ? "static" : true}
          animation={false}
          centered
          scrollable
          className="admin-update-actions__dialog"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
        >
          <form onSubmit={confirm}>
            <Modal.Header>
              <Modal.Title id={titleId} as="h2">
                {actions[action].title}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p>
                <strong>
                  v{update.version} · {update.title}
                </strong>
              </p>
              <p id={descriptionId}>{actions[action].message}</p>
              {action === "schedule" && (
                <label className="d-grid gap-2">
                  Tanggal dan jam (WIB)
                  <input
                    className="form-control"
                    type="datetime-local"
                    required
                    value={schedule}
                    disabled={saving}
                    onChange={(event) => setSchedule(event.target.value)}
                  />
                </label>
              )}
              {error && (
                <div className="alert alert-danger mt-3" role="alert">
                  {error}
                  {conflict && (
                    <button
                      className="btn btn-outline-danger mt-2"
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setAction(null);
                        onChanged();
                      }}
                    >
                      Muat ulang pembaruan
                    </button>
                  )}
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={saving}
                onClick={close}
              >
                Batal
              </button>
              <button
                type="submit"
                className={`btn ${["delete", "withdraw"].includes(action) ? "btn-danger" : "btn-primary"}`}
                disabled={saving}
              >
                {saving ? "Memproses..." : actions[action].button}
              </button>
            </Modal.Footer>
          </form>
        </Modal>
      )}
    </div>
  );
}

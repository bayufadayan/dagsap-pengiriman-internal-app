import "./AdminUpdateForm.css";

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import useToast from "@/components/ui/toast/useToast";
import { useAuth } from "@/features/auth/context/AuthContext";
import { setAccessToken } from "@/lib/api/client";

import { createUpdate, editUpdate, getBaseVersions } from "../api/updatesApi";
import {
  buildUpdateContent,
  CONTENT_SECTIONS,
  fromWibInput,
  getEffectiveState,
  getUpdateError,
  makeEditorContent,
  toWibInput,
  validateUpdatePayload,
} from "../helper/updatesHelper";
import AnnouncementDialog from "./AnnouncementDialog";
import UpdateContentEditor from "./UpdateContentEditor";

export default function AdminUpdateForm({ update }) {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState("new");
  const [newBase, setNewBase] = useState("");
  const [existingBase, setExistingBase] = useState("");
  const [title, setTitle] = useState(update?.title ?? "");
  const [targets, setTargets] = useState(update?.content.target_roles ?? ["all"]);
  const [sections, setSections] = useState(() => makeEditorContent(update?.content));
  const [publishAt, setPublishAt] = useState(() => toWibInput(update?.publish_at));
  const [bases, setBases] = useState(null);
  const [baseError, setBaseError] = useState("");
  const [baseRetry, setBaseRetry] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const savingRef = useRef(false);
  const state = update ? getEffectiveState(update) : "draft";
  const baseVersion = update?.base_version ?? (mode === "new" ? newBase : existingBase);
  const last = bases?.find((base) => base.base_version === existingBase);
  const version =
    update?.version ??
    (baseVersion
      ? `${baseVersion}/${mode === "new" ? 1 : (last?.latest_release_number ?? 0) + 1}`
      : "belum ditentukan");
  const back = update ? `/admin/updates/${update.id}` : "/admin/updates";
  const roleKeys = CONTENT_SECTIONS.slice(1).map(({ key }) => key);
  const allTargetsSelected =
    targets.includes("all") || roleKeys.every((role) => targets.includes(role));
  useEffect(() => {
    if (update) return undefined;
    const controller = new AbortController();
    getBaseVersions({ signal: controller.signal })
      .then((rows) => {
        if (!controller.signal.aborted) {
          setBases(rows);
          setBaseError("");
        }
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        if (requestError.response?.status === 401) {
          setAccessToken(null);
          setUser(null);
          return;
        }
        setBaseError(getUpdateError(requestError));
      });
    return () => controller.abort();
  }, [update, baseRetry, setUser]);
  function toggleTarget(role) {
    if (role === "all") {
      setTargets(allTargetsSelected ? [] : ["all"]);
      return;
    }
    const selected = allTargetsSelected ? roleKeys : targets;
    const nextTargets = selected.includes(role)
      ? selected.filter((value) => value !== role)
      : [...selected, role];
    setTargets(nextTargets.length === roleKeys.length ? ["all"] : nextTargets);
  }
  function previewAnnouncement() {
    try {
      setError("");
      setPreview({
        version,
        title: title || "Judul belum diisi",
        content: buildUpdateContent(targets, sections),
      });
    } catch (validationError) {
      setError(validationError.message);
    }
  }
  async function save(event) {
    event.preventDefault();
    if (savingRef.current) return;
    setError("");
    let payload;
    try {
      payload = { title: title.trim(), content: buildUpdateContent(targets, sections) };
      if (!update) Object.assign(payload, { mode, base_version: baseVersion });
      if (
        update &&
        ["draft", "scheduled"].includes(state) &&
        publishAt !== toWibInput(update.publish_at)
      ) {
        if (!publishAt && state === "scheduled")
          throw new Error("Batalkan jadwal dari halaman detail, bukan dengan mengosongkan waktu.");
        const schedule = publishAt ? fromWibInput(publishAt) : null;
        if (publishAt && (!schedule || new Date(schedule).getTime() <= Date.now()))
          throw new Error("Pilih tanggal dan jam mendatang dalam WIB.");
        payload.publish_at = schedule;
      }
      validateUpdatePayload(payload);
      if (state === "withdrawn") throw new Error("Pembaruan yang ditarik hanya dapat dibaca.");
    } catch (validationError) {
      setError(validationError.message);
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const saved = update ? await editUpdate(update.id, payload) : await createUpdate(payload);
      showToast({
        message: update
          ? "Pembaruan berhasil disimpan."
          : `Draft v${saved.version} berhasil dibuat.`,
        variant: "success",
      });
      navigate(`/admin/updates/${saved.id}`, { replace: true });
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setAccessToken(null);
        setUser(null);
        return;
      }
      setError(getUpdateError(requestError));
      if (requestError.response?.status === 409 && !update) setBaseRetry((value) => value + 1);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }
  return (
    <form className="admin-update-form" onSubmit={save}>
      <fieldset disabled={saving || state === "withdrawn"}>
        <section className="admin-update-form__panel">
          <h2>Identitas pembaruan</h2>
          {update ? (
            <p>
              Versi <strong>v{update.version}</strong> tidak dapat diubah.
            </p>
          ) : (
            <>
              <fieldset className="admin-update-form__mode">
                <legend>Jenis versi</legend>
                {[
                  ["new", "Versi Baru"],
                  ["existing", "Tambahan Versi Sebelumnya"],
                ].map(([key, label]) => (
                  <label key={key}>
                    <input
                      type="radio"
                      name="version-mode"
                      value={key}
                      checked={mode === key}
                      onChange={() => setMode(key)}
                    />{" "}
                    {label}
                  </label>
                ))}
              </fieldset>
              {mode === "new" ? (
                <label className="admin-update-form__field">
                  Versi utama
                  <input
                    className="form-control"
                    value={newBase}
                    onChange={(event) => setNewBase(event.target.value)}
                    maxLength={7}
                    pattern="[0-9]{4}\.(0[1-9]|1[0-2])"
                    placeholder="YYYY.MM"
                    required
                  />
                </label>
              ) : (
                <label className="admin-update-form__field">
                  Versi utama sebelumnya
                  <select
                    className="form-select"
                    value={existingBase}
                    onChange={(event) => setExistingBase(event.target.value)}
                    required
                    disabled={!bases}
                  >
                    <option value="">
                      {bases ? "Pilih versi utama" : "Memuat versi utama..."}
                    </option>
                    {bases?.map((base) => (
                      <option key={base.base_version} value={base.base_version}>
                        {base.base_version} (terakhir /{base.latest_release_number})
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {baseError && (
                <div className="alert alert-danger" role="alert">
                  {baseError}{" "}
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => setBaseRetry((value) => value + 1)}
                  >
                    Muat ulang versi
                  </button>
                </div>
              )}
              {bases?.length === 0 && mode === "existing" && (
                <p role="status">
                  Belum ada versi utama. Pilih Versi Baru untuk membuat yang pertama.
                </p>
              )}
              <p className="admin-update-form__hint">
                Perkiraan: v{version}. Nomor final ditentukan backend saat draft dibuat.
              </p>
            </>
          )}
          <label className="admin-update-form__field">
            Judul
            <input
              className="form-control"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
            />
            <span className="admin-update-form__hint">{title.length}/200 karakter</span>
          </label>
        </section>
        <section className="admin-update-form__panel">
          <fieldset disabled={state === "published"}>
            <legend>Target penerima</legend>
            <div className="admin-update-form__audience">
              {[{ key: "all", label: "Semua Role" }, ...CONTENT_SECTIONS.slice(1)].map(
                ({ key, label }) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={allTargetsSelected || targets.includes(key)}
                      onChange={() => toggleTarget(key)}
                    />{" "}
                    {label}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <p className="admin-update-form__hint">
            {state === "published"
              ? "Target pembaruan yang sudah tayang terkunci. Buat pembaruan baru untuk audience berbeda."
              : "Semua Role memilih atau melepas seluruh role. Pergantian target tidak menghapus isi editor."}
          </p>
        </section>
        <section className="admin-update-form__panel">
          <UpdateContentEditor sections={sections} onChange={setSections} disabled={saving} />
        </section>
        {update && ["draft", "scheduled"].includes(state) && (
          <section className="admin-update-form__panel">
            <h2>{state === "draft" ? "Rencana publikasi" : "Jadwal publikasi"}</h2>
            <label className="admin-update-form__field">
              Tanggal dan jam (WIB)
              <input
                type="datetime-local"
                className="form-control"
                value={publishAt}
                onChange={(event) => setPublishAt(event.target.value)}
              />
            </label>
            <p className="admin-update-form__hint">
              {state === "draft"
                ? "Menyimpan rencana waktu tidak mempublikasikan draft. Gunakan aksi publikasi pada halaman detail."
                : "Waktu baru harus mendatang. Gunakan Batalkan Jadwal pada halaman detail untuk kembali menjadi draft."}
            </p>
          </section>
        )}
      </fieldset>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      <div className="admin-update-form__actions">
        <Link
          className={`btn btn-outline-secondary${saving ? " disabled" : ""}`}
          to={back}
          aria-disabled={saving}
        >
          Batal
        </Link>
        <button
          type="button"
          className="btn btn-outline-primary"
          disabled={saving}
          onClick={previewAnnouncement}
        >
          Pratinjau announcement
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving || state === "withdrawn"}
        >
          {saving ? "Menyimpan..." : update ? "Simpan perubahan" : "Simpan draft"}
        </button>
      </div>
      {preview && <AnnouncementDialog update={preview} preview onHide={() => setPreview(null)} />}
    </form>
  );
}

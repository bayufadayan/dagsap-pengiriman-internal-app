import "../DashboardModal.css";
import "./DriverDeliveryModal.css";

import imageCompression from "browser-image-compression";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  CircleAlert,
  ImagePlus,
  LoaderCircle,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dropdown, Modal } from "react-bootstrap";

import { arriveDriverTrip, getDriverBoxShipments } from "../../api/driverDashboardApi";

export default function DriverDeliveryModal({ box, onClose, onSuccess }) {
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [stage, setStage] = useState("photo");
  const [cameraMode, setCameraMode] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [shipmentData, setShipmentData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const shipments = Array.isArray(shipmentData?.shipments) ? shipmentData.shipments : [];
  const previewUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  const tripId = box?.trip?.id;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!cameraMode) return undefined;

    const videoElement = videoRef.current;
    let cancelled = false;

    async function openCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Kamera alternatif tidak didukung browser ini. Coba buka lewat browser HTTPS atau pilih foto dari galeri.",
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" } },
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        cameraStreamRef.current = stream;
        if (videoElement) {
          videoElement.srcObject = stream;
          await videoElement.play();
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            "Kamera tidak dapat dibuka. Periksa izin kamera perangkat, lalu coba lagi atau gunakan galeri.",
          );
        }
      }
    }

    openCamera();

    return () => {
      cancelled = true;
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
      if (videoElement) videoElement.srcObject = null;
    };
  }, [cameraMode]);

  useEffect(() => {
    if (!box?.id || !tripId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoading(false);
      setLoadError("Data perjalanan tidak tersedia. Muat ulang dashboard driver.");
      return undefined;
    }

    const controller = new AbortController();

    async function loadShipments() {
      try {
        setIsLoading(true);
        setLoadError("");
        const result = await getDriverBoxShipments(box.id, true, { signal: controller.signal });
        if (!controller.signal.aborted) setShipmentData(result);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            error.response?.data?.message ?? "Daftar kiriman gagal dimuat. Silakan coba lagi.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadShipments();
    return () => controller.abort();
  }, [box?.id, retryCount, tripId]);

  async function selectPhoto(file) {
    setPhotoError("");
    setSubmitError("");
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setPhotoError(
        "Format foto harus JPG, PNG, atau WEBP. Foto HEIC perlu diubah ke JPG terlebih dahulu.",
      );
      return;
    }

    let selectedFile = file;
    if (file.size > 5 * 1024 * 1024) {
      try {
        setIsOptimizing(true);
        selectedFile = await imageCompression(file, {
          maxSizeMB: 4.5,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: "image/jpeg",
        });
      } catch {
        setPhotoError("Foto terlalu besar dan gagal dikompresi. Pilih foto maksimal 5 MB.");
        return;
      } finally {
        setIsOptimizing(false);
      }
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto masih lebih dari 5 MB. Pilih foto berukuran lebih kecil.");
      return;
    }

    setPhoto(selectedFile);
    setStage("photo");
    setCameraMode(false);
  }

  function takeAlternativePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("Kamera belum siap mengambil foto. Silakan coba lagi.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Foto gagal diambil. Silakan coba lagi.");
          return;
        }

        selectPhoto(new File([blob], `bukti-kedatangan-${Date.now()}.jpg`, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.85,
    );
  }

  async function handleConfirmArrival() {
    if (!photo || !tripId || isSubmitting || shipments.length === 0) return;

    const payload = new FormData();
    payload.append("proof", photo);
    payload.append("shipment_ids", JSON.stringify(shipments.map((shipment) => shipment.id)));

    try {
      setIsSubmitting(true);
      setSubmitError("");
      await arriveDriverTrip(tripId, payload);
      onSuccess();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ?? "Kedatangan gagal disimpan. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      show
      centered
      scrollable
      onHide={isSubmitting ? undefined : onClose}
      backdrop={isSubmitting ? "static" : true}
      keyboard={!isSubmitting}
      className="dashboard-modal driver-delivery-modal"
      aria-labelledby="driver-delivery-modal-title"
    >
      <Modal.Header closeButton={!isSubmitting} closeLabel="Tutup bukti kedatangan">
        <div>
          <Modal.Title id="driver-delivery-modal-title" as="h2">
            {stage === "photo" ? "Foto Bukti Kedatangan" : "Konfirmasi Kedatangan"}
          </Modal.Title>
          <p className="driver-delivery-modal__subtitle">
            {box.name} · {box.code}
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        {stage === "photo" ? (
          <>
            <p className="driver-delivery-modal__description">
              Ambil foto sebagai bukti bahwa box telah tiba di lokasi tujuan.
            </p>
            <div className="driver-delivery-modal__destination">
              Tujuan <strong>{box.destination_location?.name ?? "Lokasi tujuan"}</strong>
            </div>

            {cameraMode ? (
              <div className="driver-delivery-modal__camera">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label="Pratinjau kamera alternatif"
                />
                {cameraError && (
                  <p className="driver-delivery-modal__error" role="alert">
                    {cameraError}
                  </p>
                )}
                <div className="driver-delivery-modal__camera-actions">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setCameraMode(false)}
                  >
                    <CameraOff size={16} aria-hidden="true" /> Tutup Kamera
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={takeAlternativePhoto}
                    disabled={Boolean(cameraError)}
                  >
                    <Camera size={16} aria-hidden="true" /> Ambil Foto
                  </button>
                </div>
              </div>
            ) : (
              <>
                {previewUrl ? (
                  <div className="driver-delivery-modal__preview">
                    <img src={previewUrl} alt="Pratinjau foto bukti kedatangan" />
                    <span>
                      <CheckCircle2 size={15} aria-hidden="true" /> Foto siap dikirim
                    </span>
                  </div>
                ) : (
                  <div className="driver-delivery-modal__empty">
                    <ImagePlus size={35} aria-hidden="true" />
                    <strong>Belum ada foto</strong>
                    <span>Ambil foto box di lokasi tujuan sebagai bukti kedatangan.</span>
                  </div>
                )}

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="visually-hidden"
                  tabIndex={-1}
                  aria-label="Ambil foto melalui kamera perangkat"
                  onChange={(event) => {
                    selectPhoto(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="visually-hidden"
                  tabIndex={-1}
                  aria-label="Pilih foto dari galeri"
                  onChange={(event) => {
                    selectPhoto(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <div className="driver-delivery-modal__input-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    <Camera size={17} aria-hidden="true" /> Buka Kamera
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    <ImagePlus size={17} aria-hidden="true" /> Pilih dari Galeri
                  </button>
                  <Dropdown align="end">
                    <Dropdown.Toggle
                      variant="outline-secondary"
                      className="driver-delivery-modal__more"
                      aria-label="Opsi kamera lainnya"
                      title="Opsi lainnya"
                    >
                      <MoreHorizontal size={19} aria-hidden="true" />
                    </Dropdown.Toggle>
                    <Dropdown.Menu>
                      <Dropdown.Item
                        onClick={() => {
                          setCameraError("");
                          setCameraMode(true);
                        }}
                      >
                        Kamera Alternatif
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                </div>
              </>
            )}
            {isOptimizing && (
              <p className="driver-delivery-modal__info" role="status">
                <LoaderCircle
                  size={16}
                  className="driver-delivery-modal__spinner"
                  aria-hidden="true"
                />{" "}
                Mengoptimalkan foto…
              </p>
            )}
            {photoError && (
              <p className="driver-delivery-modal__error" role="alert">
                {photoError}
              </p>
            )}

            {isLoading ? (
              <p className="driver-delivery-modal__info" role="status">
                <LoaderCircle
                  size={16}
                  className="driver-delivery-modal__spinner"
                  aria-hidden="true"
                />{" "}
                Memuat daftar kiriman…
              </p>
            ) : loadError ? (
              <div className="driver-delivery-modal__load-error" role="alert">
                <CircleAlert size={18} aria-hidden="true" />
                <span>{loadError}</span>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  <RefreshCw size={14} aria-hidden="true" /> Coba lagi
                </button>
              </div>
            ) : (
              <p className="driver-delivery-modal__info">
                {shipments.length} kiriman aktif akan dikonfirmasi tiba bersama box ini.
              </p>
            )}
          </>
        ) : (
          <div className="driver-delivery-modal__confirmation">
            <CheckCircle2 size={34} aria-hidden="true" />
            <h3>Pastikan box sudah tiba</h3>
            <p>
              Apakah <strong>{box.name}</strong> telah sampai di{" "}
              <strong>{box.destination_location?.name ?? "lokasi tujuan"}</strong>?
            </p>
            <div className="driver-delivery-modal__confirmation-details">
              <span>Foto bukti</span>
              <img src={previewUrl} alt="Foto bukti untuk konfirmasi kedatangan" />
              <span>Kiriman di dalam box</span>
              <strong>{shipments.length} kiriman</strong>
            </div>
            <p className="driver-delivery-modal__info">
              Setelah dikonfirmasi, status kiriman berubah menjadi tiba di tujuan atau transit.
              Proses unload selanjutnya dilakukan oleh PIC.
            </p>
            {submitError && (
              <p className="driver-delivery-modal__error" role="alert">
                {submitError}
              </p>
            )}
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        {stage === "photo" ? (
          <>
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Batal
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={
                !photo ||
                isOptimizing ||
                isLoading ||
                Boolean(loadError) ||
                shipments.length === 0 ||
                cameraMode
              }
              onClick={() => setStage("confirm")}
            >
              Lanjut Konfirmasi
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isSubmitting}
              onClick={() => setStage("photo")}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Kembali
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={isSubmitting}
              onClick={handleConfirmArrival}
            >
              {isSubmitting ? (
                <LoaderCircle
                  size={16}
                  className="driver-delivery-modal__spinner"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2 size={16} aria-hidden="true" />
              )}
              {isSubmitting ? "Menyimpan…" : "Konfirmasi Sampai"}
            </button>
          </>
        )}
      </Modal.Footer>
    </Modal>
  );
}

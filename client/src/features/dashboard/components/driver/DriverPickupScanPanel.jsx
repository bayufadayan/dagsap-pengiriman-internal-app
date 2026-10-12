import "./DriverPickupScanPanel.css";

import { BrowserMultiFormatReader } from "@zxing/library";
import { Camera, CameraOff, CheckCircle2, CircleAlert, LoaderCircle, ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function DriverPickupScanPanel({ selectedCount, totalCount, onDetected }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const detectedRef = useRef(onDetected);
  const lastScanRef = useRef({ text: "", at: 0 });
  const [cameraState, setCameraState] = useState("loading");
  const [cameraError, setCameraError] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    detectedRef.current = onDetected;
  }, [onDetected]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCameraState("loading");
    setCameraError("");
    setScanResult(null);

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Browser tidak mendukung akses kamera. Gunakan checklist manual.");
        setCameraState("error");
        return;
      }

      try {
        if (cancelled || !videoRef.current) {
          return;
        }

        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromConstraints(
          { audio: false, video: { facingMode: { ideal: "environment" } } },
          videoRef.current,
          (result) => {
            if (!result || cancelled) {
              return;
            }

            const code = result.getText().trim();
            const now = Date.now();
            if (
              !code ||
              (lastScanRef.current.text === code && now - lastScanRef.current.at < 1600)
            ) {
              return;
            }

            lastScanRef.current = { text: code, at: now };
            const feedback = detectedRef.current(code);
            setScanResult(feedback);
            if (feedback?.tone === "success" && navigator.vibrate) {
              navigator.vibrate(80);
            }
          },
        );

        if (cancelled) {
          controls.stop();
        } else {
          controlsRef.current = controls;
          setCameraState("ready");
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error.name === "NotAllowedError"
              ? "Akses kamera ditolak. Izinkan kamera pada pengaturan browser lalu coba lagi."
              : "Kamera gagal dijalankan. Pastikan situs memakai HTTPS dan kamera tidak dipakai aplikasi lain.";
          setCameraError(message);
          setCameraState("error");
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
        // eslint-disable-next-line react-hooks/exhaustive-deps
        videoRef.current.srcObject = null;
      }
    };
  }, [retryCount]);

  return (
    <div className="driver-pickup-scan">
      <div className="driver-pickup-scan__info">
        <ScanLine size={21} />
        <div>
          <strong>Arahkan kamera ke QR shipment</strong>
          <span>
            Hanya kode yang ada dalam box ini yang otomatis dicentang. Scan tidak mengubah data
            backend.
          </span>
        </div>
      </div>
      <div className="driver-pickup-scan__camera">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          aria-label="Tampilan kamera pemindai QR shipment"
        />
        {cameraState === "ready" && (
          <span className="driver-pickup-scan__target" aria-hidden="true" />
        )}
        {cameraState === "loading" && (
          <div className="driver-pickup-scan__overlay" role="status">
            <LoaderCircle className="driver-pickup-modal__spinner" size={25} />
            <span>Mengaktifkan kamera...</span>
          </div>
        )}
        {cameraState === "error" && (
          <div className="driver-pickup-scan__overlay" role="alert">
            <CameraOff size={26} />
            <span>{cameraError}</span>
            <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setRetryCount((count) => count + 1)}>
              <Camera size={15} /> Coba kamera lagi
            </button>
          </div>
        )}
      </div>
      {scanResult ? (
        <p
          className={"driver-pickup-scan__result driver-pickup-scan__result--" + scanResult.tone}
          role="status"
          aria-live="polite"
        >
          {scanResult.tone === "success" ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
          {scanResult.message}
        </p>
      ) : (
        <p className="driver-pickup-scan__counter" role="status">
          {selectedCount} dari {totalCount} kiriman sudah dicentang.
        </p>
      )}
      <small>
        Kamu bisa kembali ke checklist kapan saja. Kiriman yang sudah dicentang tetap tersimpan.
      </small>
    </div>
  );
}

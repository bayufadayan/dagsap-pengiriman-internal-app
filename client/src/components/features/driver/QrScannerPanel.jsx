import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

async function safelyStopScanner(scanner) {
  if (!scanner) return;

  try {
    if (scanner.isScanning) {
      await scanner.stop();
    }
  } catch {
    // Abaikan error stop, karena cleanup tidak boleh bikin React crash.
  }

  try {
    await scanner.clear();
  } catch {
    // Abaikan error clear saat scanner belum benar-benar sempat start.
  }
}

export default function QrScannerPanel({
  isActive = true,
  onDetected,
  className = "",
  height = 360,
}) {
  const reactId = useId();

  const elementId = useMemo(() => `qr-reader-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [reactId]);

  const scannerRef = useRef(null);
  const onDetectedRef = useRef(onDetected);
  const scanLockedRef = useRef(false);
  const startRunIdRef = useRef(0);

  const [isStarting, setIsStarting] = useState(false);
  const [scannerError, setScannerError] = useState("");

  useEffect(() => {
    onDetectedRef.current = onDetected;
  }, [onDetected]);

  const resetReaderElement = useCallback(() => {
    const readerElement = document.getElementById(elementId);

    if (readerElement) {
      readerElement.replaceChildren();
    }
  }, [elementId]);

  useEffect(() => {
    if (!isActive) {
      startRunIdRef.current += 1;
      scanLockedRef.current = false;

      const scanner = scannerRef.current;
      scannerRef.current = null;

      safelyStopScanner(scanner).finally(resetReaderElement);

      return undefined;
    }

    let isCancelled = false;
    const currentRunId = startRunIdRef.current + 1;
    startRunIdRef.current = currentRunId;
    scanLockedRef.current = false;

    async function startScanner() {
      let scanner = null;

      try {
        setIsStarting(true);
        setScannerError("");

        await safelyStopScanner(scannerRef.current);
        scannerRef.current = null;
        resetReaderElement();

        if (isCancelled || currentRunId !== startRunIdRef.current) return;

        scanner = new Html5Qrcode(elementId);
        scannerRef.current = scanner;

        const cameras = await Html5Qrcode.getCameras();

        if (isCancelled || currentRunId !== startRunIdRef.current) {
          await safelyStopScanner(scanner);
          return;
        }

        const backCamera = cameras.find((camera) =>
          /back|rear|environment/i.test(camera.label || ""),
        );

        const cameraConfig = backCamera
          ? { deviceId: { exact: backCamera.id } }
          : { facingMode: "environment" };

        await scanner.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          async (decodedText) => {
            if (scanLockedRef.current) return;

            const cleanText = decodedText.trim();
            if (!cleanText) return;

            scanLockedRef.current = true;
            onDetectedRef.current?.(cleanText);
          },
          () => {
            // Scan failure per frame tidak perlu ditampilkan.
          },
        );

        if (isCancelled || currentRunId !== startRunIdRef.current) {
          await safelyStopScanner(scanner);
        }
      } catch {
        if (!isCancelled && currentRunId === startRunIdRef.current) {
          setScannerError(
            "Kamera tidak bisa dibuka. Pastikan izin kamera aktif dan aplikasi berjalan di localhost atau HTTPS.",
          );
        }

        await safelyStopScanner(scanner);
      } finally {
        if (!isCancelled && currentRunId === startRunIdRef.current) {
          setIsStarting(false);
        }
      }
    }

    startScanner();

    return () => {
      isCancelled = true;
      startRunIdRef.current += 1;

      const scanner = scannerRef.current;
      scannerRef.current = null;

      safelyStopScanner(scanner).finally(resetReaderElement);
    };
  }, [elementId, isActive, resetReaderElement]);

  return (
    <div
      className={`position-relative bg-dark rounded-4 overflow-hidden border ${className}`}
      style={{ minHeight: height }}
    >
      <div id={elementId} className="w-100" />

      {isStarting && (
        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-dark text-white">
          <Loader2 className="animate-spin mb-2" size={32} />
          <div className="small">Mengaktifkan kamera...</div>
        </div>
      )}

      {scannerError && (
        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-light text-center p-4">
          <div
            className="rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center mb-3"
            style={{ width: 58, height: 58 }}
          >
            <CameraOff size={28} />
          </div>

          <div className="fw-bold mb-1">Kamera tidak tersedia</div>
          <p className="small text-secondary mb-0">{scannerError}</p>
        </div>
      )}

      {!scannerError && (
        <div className="position-absolute bottom-0 start-0 w-100 p-3 text-white">
          <div className="bg-dark bg-opacity-75 rounded-3 px-3 py-2 small d-inline-flex align-items-center gap-2">
            <Camera size={16} />
            Arahkan kamera ke QR barang
          </div>
        </div>
      )}
    </div>
  );
}

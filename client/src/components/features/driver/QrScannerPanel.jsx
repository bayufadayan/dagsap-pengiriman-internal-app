import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, Loader2 } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

export default function QrScannerPanel({
  isActive = true,
  onDetected,
  className = "",
  height = 360,
}) {
  const reactId = useId();

  const elementId = useMemo(() => `qr-reader-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`, [reactId]);

  const scannerRef = useRef(null);
  const lastDecodedTextRef = useRef("");
  const lastDecodedAtRef = useRef(0);

  const [isStarting, setIsStarting] = useState(false);
  const [scannerError, setScannerError] = useState("");

  useEffect(() => {
    if (!isActive) return undefined;

    let isMounted = true;
    const html5QrCode = new Html5Qrcode(elementId);
    scannerRef.current = html5QrCode;

    async function startScanner() {
      try {
        setIsStarting(true);
        setScannerError("");

        const cameras = await Html5Qrcode.getCameras();
        const backCamera = cameras.find((camera) =>
          /back|rear|environment/i.test(camera.label || ""),
        );

        const cameraConfig = backCamera
          ? { deviceId: { exact: backCamera.id } }
          : { facingMode: "environment" };

        await html5QrCode.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            const cleanText = decodedText.trim();
            const now = Date.now();

            if (cleanText === lastDecodedTextRef.current && now - lastDecodedAtRef.current < 1500) {
              return;
            }

            lastDecodedTextRef.current = cleanText;
            lastDecodedAtRef.current = now;
            onDetected?.(cleanText);
          },
          () => {
            // Scan failure per frame tidak perlu ditampilkan.
          },
        );
      } catch {
        if (isMounted) {
          setScannerError(
            "Kamera tidak bisa dibuka. Pastikan izin kamera aktif dan aplikasi berjalan di localhost atau HTTPS.",
          );
        }
      } finally {
        if (isMounted) {
          setIsStarting(false);
        }
      }
    }

    startScanner();

    return () => {
      isMounted = false;

      const scanner = scannerRef.current;

      if (!scanner) return;

      const stopScanner = async () => {
        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }

          await scanner.clear();
        } catch {
          // Abaikan error cleanup scanner supaya tidak ganggu unmount React.
        }
      };

      stopScanner();
    };
  }, [elementId, isActive, onDetected]);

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

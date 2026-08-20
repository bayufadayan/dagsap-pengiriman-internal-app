import { useEffect, useState } from "react";

import { generateQrDataUrl } from "./qrCode";

export default function useQrCode(code) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(Boolean(code));
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function createQrCode() {
      setQrDataUrl("");
      setError("");

      if (!code) {
        setIsGenerating(false);
        return;
      }

      setIsGenerating(true);

      try {
        const dataUrl = await generateQrDataUrl(code);
        if (isActive) setQrDataUrl(dataUrl);
      } catch {
        if (isActive) setError("QR Code gagal dibuat.");
      } finally {
        if (isActive) setIsGenerating(false);
      }
    }

    createQrCode();

    return () => {
      isActive = false;
    };
  }, [code]);

  return { qrDataUrl, isGenerating, error };
}

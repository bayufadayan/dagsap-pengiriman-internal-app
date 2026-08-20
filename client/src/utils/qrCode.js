import QRCode from "qrcode";

const QR_OPTIONS = {
  errorCorrectionLevel: "H",
  margin: 2,
  width: 600,
  color: {
    dark: "#000000",
    light: "#ffffff",
  },
};

export async function generateQrDataUrl(code) {
  const qrValue = String(code || "").trim();
  if (!qrValue) return "";

  return QRCode.toDataURL(qrValue, QR_OPTIONS);
}

export async function downloadQrCode(code, filename = "qrcode.png") {
  const qrDataUrl = await generateQrDataUrl(code);
  if (!qrDataUrl) return;

  const link = document.createElement("a");
  link.href = qrDataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

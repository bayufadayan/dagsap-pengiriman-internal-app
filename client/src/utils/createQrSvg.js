import QRCode from "qrcode";

export default function createQrSvg(code, { width = 400, margin = 4 } = {}) {
  if (!code) return "";

  const { modules } = QRCode.create(code, {
    errorCorrectionLevel: "M",
  });

  const viewBoxSize = modules.size + margin * 2;
  const cells = [];

  for (let row = 0; row < modules.size; row += 1) {
    for (let column = 0; column < modules.size; column += 1) {
      if (modules.get(row, column)) {
        cells.push(`M${column + margin} ${row + margin}h1v1h-1z`);
      }
    }
  }

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${viewBoxSize} ${viewBoxSize}"
      width="${width}"
      height="${width}"
      shape-rendering="crispEdges"
    >
      <path fill="#fff" d="M0 0h${viewBoxSize}v${viewBoxSize}H0z" />
      <path fill="#111" d="${cells.join("")}" />
    </svg>
  `;
}

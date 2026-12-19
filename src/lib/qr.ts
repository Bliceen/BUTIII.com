import QRCode from "qrcode";

/**
 * A QR code as a small inline SVG (one path, no library on the client). Made on the server at
 * build time; the dark modules take the current text colour so it can sit on any surface.
 */
export function qrSvg(text: string, label: string) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = modules.size;
  const q = 2; // quiet zone, in modules
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) if (modules.get(y, x)) d += `M${x + q} ${y + q}h1v1h-1z`;
  }
  const side = n + q * 2;
  const safe = label.replace(/[<>&"]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" role="img" aria-label="${safe}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#f4eee2"/><path d="${d}" fill="#232629"/></svg>`;
}

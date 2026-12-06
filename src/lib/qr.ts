import QRCode from "qrcode";
import { jsPDF } from "jspdf";

export async function renderQrPng(data: string): Promise<Buffer> {
  const buf = await QRCode.toBuffer(data, {
    type: "png",
    margin: 1,
    width: 512,
    errorCorrectionLevel: "M",
  });
  return buf;
}

export async function renderQrSvg(data: string): Promise<string> {
  return QRCode.toString(data, { type: "svg", margin: 1 });
}

export async function renderQrPdfLabel(
  data: string,
  caption: string,
): Promise<Buffer> {
  const png = await QRCode.toDataURL(data, { width: 256, margin: 1 });
  const doc = new jsPDF({ unit: "mm", format: [70, 50] });
  doc.setFontSize(8);
  doc.text("SIAN Experience — Sample QR (placeholder label)", 5, 6);
  doc.addImage(png, "PNG", 12, 10, 46, 46);
  doc.setFontSize(7);
  doc.text(caption.slice(0, 42), 5, 47);
  const out = doc.output("arraybuffer");
  return Buffer.from(out);
}

export function generatePublicToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
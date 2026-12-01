import { PDFDocument } from "pdf-lib";

/** A single proportional page; cap physical dimensions, never split into A4. */
export function reportPageSize(width: number, height: number) {
  if (width <= 0 || height <= 0) throw new Error("The report is empty.");
  const scale = Math.min(0.75, 14000 / Math.max(width, height));
  return { width: width * scale, height: height * scale, scale };
}

export async function createLongReportPdf(element: HTMLElement, title: string) {
  const { default: html2canvas } = await import("html2canvas-pro");
  await document.fonts.ready;
  await Promise.all(Array.from(element.querySelectorAll("img")).map(img => img.decode().catch(() => undefined)));
  const width = Math.ceil(element.getBoundingClientRect().width);
  const height = Math.ceil(element.scrollHeight);
  const size = reportPageSize(width, height);
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setAuthor("Riverbend Autoglass Inc.");
  const page = pdf.addPage([size.width, size.height]);
  // Small image strips avoid browser canvas height/memory limits on long reports.
  for (let top = 0; top < height; top += 1400) {
    const stripHeight = Math.min(1400, height - top);
    const canvas = await html2canvas(element, {
      scale: 1.5, width, height: stripHeight, y: top,
      // Match the live media-query viewport so the clone cannot reflow after
      // we measured height (especially charts and stacked sections on phones).
      windowWidth: window.innerWidth, windowHeight: window.innerHeight,
      scrollX: 0, scrollY: 0, useCORS: true, backgroundColor: null,
      logging: false,
    });
    const image = await pdf.embedJpg(canvas.toDataURL("image/jpeg", 0.95));
    page.drawImage(image, { x: 0, y: size.height - (top + stripHeight) * size.scale,
      width: size.width, height: stripHeight * size.scale });
    canvas.width = 0;
    canvas.height = 0;
  }
  const bytes = await pdf.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export function downloadReportPdf(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
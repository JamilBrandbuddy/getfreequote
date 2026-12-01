import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { reportPageSize } from "./long-report-pdf";

describe("single long-page report export", () => {
  it("uses one page proportional to the entire report instead of A4", async () => {
    const size = reportPageSize(1200, 8000);
    expect(size.width).toBe(900);
    expect(size.height).toBe(6000);
    const pdf = await PDFDocument.create();
    pdf.addPage([size.width, size.height]);
    const readback = await PDFDocument.load(await pdf.save());
    expect(readback.getPageCount()).toBe(1);
    expect(readback.getPage(0).getHeight()).toBe(6000);
  });
  it("keeps extremely long reports on one proportional supported page", () => {
    const size = reportPageSize(1200, 60000);
    expect(size.height).toBe(14000);
    expect(size.height / size.width).toBeCloseTo(50);
  });
});
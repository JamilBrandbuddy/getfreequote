import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReportPdfExport({ children, title, filename, disabled = false }: {
  children: ReactNode; title: string; filename: string; disabled?: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState<Blob | null>(null);
  async function exportReport() {
    if (busy) return;
    setBusy(true);
    setError("");
    setReady(null);
    try {
      const { createLongReportPdf, downloadReportPdf } = await import("@/lib/long-report-pdf");
      // Allow React and chart ResizeObservers to finish the offscreen layout.
      await new Promise(resolve => setTimeout(resolve, 400));
      const element = target.current;
      if (!element) throw new Error("Report could not be prepared. Please try again.");
      const blob = await createLongReportPdf(element, title);
      if (window.matchMedia("(pointer: coarse)").matches) {
        // Safari needs a fresh user gesture after the PDF has been generated.
        setReady(blob);
      } else downloadReportPdf(blob, filename);
    } catch (e) {
      setError(e instanceof Error ? e.message : "PDF export failed. Please try again.");
    } finally { setBusy(false); }
  }
  async function savePrepared() {
    if (!ready) return;
    const file = new File([ready], filename, { type: "application/pdf" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title }); return; }
      catch (e) { if (e instanceof DOMException && e.name === "AbortError") return; }
    }
    const { downloadReportPdf } = await import("@/lib/long-report-pdf");
    downloadReportPdf(ready, filename);
  }
  return <div className="flex flex-col items-start gap-2">
    <Button variant="outline" disabled={disabled || busy} onClick={ready ? savePrepared : exportReport}>
      {busy ? <Loader2 className="animate-spin" /> : <Download />}
      {busy ? "Preparing PDF…" : ready ? "Download PDF" : "Export Report as PDF"}
    </Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {busy && createPortal(<div aria-hidden="true" className="report-pdf-stage"><div ref={target} className="report-pdf-content bg-background p-8 text-foreground">{children}</div></div>, document.body)}
  </div>;
}
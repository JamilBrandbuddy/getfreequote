import { describe, it, expect } from "vitest";
import { sumRows, googleDerived, breakdownIssue, quoteConversionRate, formatMetric, momChange, normalizeReportData, filledColumns, callSummary, comparisonReport, reportTrendValues, META_CAMPAIGN_METRICS, SECTIONS, type CampaignRow } from "./marketing-report";

import { reportDataSchema } from "./marketing-report.schema";

const row = (values: CampaignRow["values"]): CampaignRow => ({ id: "x", name: "c", sub: "", kind: "", notes: "", values });

describe("marketing report", () => {
  it("keeps ON comparisons for that month through save validation", () => {
    const data = normalizeReportData(reportDataSchema.parse(normalizeReportData({ showComparison: true })));
    expect(comparisonReport(data, { submissions: 100 })).toEqual({ submissions: 100 });
  });
  it("keeps OFF comparisons for that month through save validation", () => {
    const data = normalizeReportData(reportDataSchema.parse(normalizeReportData({ showComparison: false })));
    expect(data.showComparison).toBe(false);
    expect(comparisonReport(data, { submissions: 100 })).toBeNull();
    expect(normalizeReportData({ showComparison: true }).showComparison).toBe(true);
  });
  it("preserves existing reports' comparison default", () => {
    expect(reportDataSchema.parse(normalizeReportData({})).showComparison).toBe(true);
  });
  it("charts use summary leads, three call sources and monthly Meta plus Google spend", () => {
    const data = normalizeReportData({ sections: {
      booking: { values: { bookings: 5, completed: 3 } }, contact: { values: { inquiries: 4 } },
      calls: { values: { tracked: 12 } }, gbp: { values: { calls: 8 } },
      meta: { values: { spend: 150, leads: 90 } }, gads: { values: { spend: 250, calls: 5 } },
    }, metaCampaigns: [row({ spend: 150, leads: 90 })] });
    expect(reportTrendValues(data, { submissions: 20, spam: 0, uniqueCustomers: 19, converted: 1, notConverted: 1, pending: 18 })).toEqual({ leads: 29, calls: 25, spend: 400 });
  });
  it("chart gaps do not treat missing lead or spend figures as zero", () => {
    expect(reportTrendValues(normalizeReportData(null), null)).toEqual({ leads: null, calls: null, spend: null });
  });
  it("adds website, Business Profile and Google Ads calls only once", () => {
    const data = normalizeReportData({ sections: {
      calls: { values: { tracked: 12, qualified: 7 } },
      gbp: { values: { calls: 8 } },
      gads: { values: { calls: 5 } },
      meta: { values: { calls: 100 } },
    }, googleCampaigns: [row({ phoneConv: 5 })] });
    expect(callSummary(data)).toEqual({ total: 25, sources: [
      { key: "website", label: "Website phone calls", value: 12 },
      { key: "gbp", label: "Google Business Profile calls", value: 8 },
      { key: "googleAds", label: "Google Ads calls", value: 5 },
    ] });
  });
  it("excludes unentered call sources but keeps explicitly entered zero", () => {
    const data = normalizeReportData({ sections: {
      calls: { values: { tracked: 0 } }, gbp: { values: { calls: "na" } }, gads: { values: { calls: null } },
    } });
    expect(callSummary(data)).toEqual({ total: 0, sources: [{ key: "website", label: "Website phone calls", value: 0 }] });
    expect(callSummary(normalizeReportData(null))).toEqual({ total: null, sources: [] });
  });
  it("stores entered Google conversion per click in percentage points without multiplying it", () => {
    const data = normalizeReportData({ sections: { gads: { values: { conversionPerClick: 5 }, notes: "" } } });
    const metric = SECTIONS.find(s => s.key === "gads")?.metrics.find(m => m.key === "conversionPerClick");
    expect(metric?.unit).toBe("percent");
    expect(data.sections["gads"]?.values["conversionPerClick"]).toBe(5);
  });
  it("preserves manually entered Google cost per call as a money metric", () => {
    const data = normalizeReportData({ sections: { gads: { values: { costPerCall: 15.5 }, notes: "" } } });
    expect(SECTIONS.find(s => s.key === "gads")?.metrics.find(m => m.key === "costPerCall")?.unit).toBe("money");
    expect(data.sections["gads"]?.values["costPerCall"]).toBe(15.5);
  });
  it("sums campaign totals across multiple rows, ignoring missing and N/A", () => {
    expect(sumRows([row({ spend: 100.5 }), row({ spend: 49.5 }), row({ spend: "na" }), row({})], "spend")).toBe(150);
  });
  it("returns null total when no campaign has a number", () => {
    expect(sumRows([row({ spend: "na" }), row({})], "spend")).toBeNull();
  });
  it("calculates Google CTR, CPC and cost per conversion", () => {
    expect(googleDerived({ impressions: 1000, clicks: 50, spend: 200, conversions: 4 })).toEqual({ ctr: 5, cpc: 4, costPerConversion: 50 });
    expect(googleDerived({ impressions: 1000, clicks: 0, spend: 200 }).cpc).toBeNull();
  });
  it("flags a conversion breakdown larger than the total", () => {
    expect(breakdownIssue(row({ conversions: 5, phoneConv: 3, formConv: 3 }))).not.toBeNull();
    expect(breakdownIssue(row({ conversions: 6, phoneConv: 3, formConv: 3 }))).toBeNull();
  });
  it("conversion rate excludes spam quotes", () => {
    expect(quoteConversionRate({ submissions: 12, spam: 2, uniqueCustomers: 9, converted: 3, notConverted: 1, pending: 6 })).toBe(30);
    expect(quoteConversionRate({ submissions: 0, spam: 0, uniqueCustomers: 0, converted: 0, notConverted: 0, pending: 0 })).toBeNull();
  });
  it("keeps missing, not available and zero distinguishable", () => {
    expect(formatMetric(null, "count")).toBe("Not entered");
    expect(formatMetric("na", "count")).toBe("Not available");
    expect(formatMetric(0, "count")).toBe("0");
  });
  it("month-over-month change is not computed from a zero or missing month", () => {
    expect(momChange(150, 100)).toBe(50);
    expect(momChange(5, 0)).toBeNull();
    expect(momChange(5, null)).toBeNull();
  });
  it("hides campaign columns with no entered numbers", () => {
    const keys = filledColumns([row({ spend: 10, clicks: "na" }), row({ costPerResult: 0.8 })], META_CAMPAIGN_METRICS).map(m => m.key);
    expect(keys).toEqual(["spend", "costPerResult"]);
  });
  it("Meta campaigns include Cost per result", () => {
    expect(META_CAMPAIGN_METRICS.some(m => m.key === "costPerResult" && m.unit === "money")).toBe(true);
  });
  it("normalizes unknown data safely", () => {
    expect(normalizeReportData(null).metaCampaigns).toEqual([]);
  });
});

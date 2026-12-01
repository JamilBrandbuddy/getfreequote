import { Area, AreaChart, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export interface MarketingTrendPoint { label: string; leads: number | null; calls: number | null; spend: number | null }
const config = {
  leads: { label: "Total leads", color: "var(--chart-2)" },
  calls: { label: "Total calls", color: "var(--primary)" },
  spend: { label: "Ad spend", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function MarketingTrendCharts({ points, currency }: { points: MarketingTrendPoint[]; currency: string }) {
  const hasActivity = points.some(p => p.leads !== null || p.calls !== null);
  const hasSpend = points.some(p => p.spend !== null);
  if (!hasActivity && !hasSpend) return null;
  const money = (v: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency, maximumFractionDigits: 0 }).format(v);
  const axis = { tickLine: false, axisLine: false, tickMargin: 8, minTickGap: 16 };
  return <section aria-label="Monthly marketing trends" className="mt-6 border-y border-border py-5">
    <h2 className="mb-4 text-lg font-semibold">Monthly trends</h2>
    <div className="grid min-w-0 gap-6 lg:grid-cols-2">
      {hasActivity && <div className="min-w-0">
        <h3 className="text-sm font-semibold">Total Leads &amp; Calls</h3>
        <div className="mb-3 mt-2 flex gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-chart-2" />Total leads</span><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-primary" />Total calls</span></div>
        <ChartContainer config={config} className="h-48 w-full aspect-auto">
          <AreaChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis dataKey="label" {...axis} /><YAxis {...axis} width={36} allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area type="monotone" dataKey="leads" stroke="var(--color-leads)" fill="var(--color-leads)" fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} connectNulls={false} />
            <Area type="monotone" dataKey="calls" stroke="var(--color-calls)" fill="var(--color-calls)" fillOpacity={0.04} strokeWidth={2} isAnimationActive={false} connectNulls={false} />
          </AreaChart>
        </ChartContainer>
      </div>}
      {hasSpend && <div className="min-w-0">
        <h3 className="text-sm font-semibold">Ad Spend vs Leads · {currency}</h3>
        <div className="mb-3 mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-chart-1" />Meta + Google spend</span><span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-chart-2" />Total leads</span></div>
        <ChartContainer config={config} className="h-48 w-full aspect-auto">
          <ComposedChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
            <XAxis dataKey="label" {...axis} /><YAxis yAxisId="spend" {...axis} width={64} tickFormatter={money} /><YAxis yAxisId="leads" {...axis} width={32} orientation="right" allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent formatter={(value, name) => <div className="flex w-full justify-between gap-4"><span className="text-muted-foreground">{name === "spend" ? "Ad spend" : "Total leads"}</span><span className="font-medium tabular-nums">{name === "spend" ? money(Number(value)) : value}</span></div>} />} />
            <Area yAxisId="spend" type="monotone" dataKey="spend" stroke="var(--color-spend)" fill="var(--color-spend)" fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} connectNulls={false} />
            <Line yAxisId="leads" type="monotone" dataKey="leads" stroke="var(--color-leads)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} connectNulls={false} />
          </ComposedChart>
        </ChartContainer>
      </div>}
    </div>
  </section>;
}

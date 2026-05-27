"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { CohortRow } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

function heatColor(value: number, max = 0.7) {
  const ratio = Math.min(1, value / max);
  const alpha = 0.05 + ratio * 0.65;
  return `rgba(154, 230, 123, ${alpha.toFixed(2)})`;
}

export default function CohortsPage() {
  const { client } = useClient();
  const [rows, setRows] = useState<CohortRow[]>([]);

  useEffect(() => {
    adapterFor(client).cohorts().then(setRows);
  }, [client]);

  const blendedD30 = rows.length ? rows.reduce((s, r) => s + r.d30, 0) / rows.length : 0;
  const blendedSecond = rows.length ? rows.reduce((s, r) => s + r.secondDepRate, 0) / rows.length : 0;

  return (
    <>
      <TopBar title="Cohorts & retention" subtitle={`FTD cohort retention and conversion · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Blended D30" value={`${(blendedD30 * 100).toFixed(1)}%`} />
          <Stat label="FTD → 2nd dep" value={`${(blendedSecond * 100).toFixed(1)}%`} tone="pos" />
          <Stat label="Cohorts tracked" value={rows.length.toString()} />
          <Stat label="Best cohort" value={rows.reduce((b, r) => (r.d30 > b.d30 ? r : b), rows[0] ?? { cohort: "—", d30: 0 } as any).cohort ?? "—"} />
        </div>

        <Card>
          <CardHeader title="Retention heatmap" subtitle="By month of FTD · % of players still active" />
          <div className="px-2 pb-4">
            <div className="grid grid-cols-[100px_60px_repeat(3,1fr)_90px_110px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Cohort</div>
              <div className="text-right">FTDs</div>
              <div className="text-center">D1</div>
              <div className="text-center">D7</div>
              <div className="text-center">D30</div>
              <div className="text-right">2nd dep</div>
              <div className="text-right pr-1">D30 GGR / FTD</div>
            </div>
            {rows.map((r) => (
              <div key={r.cohort} className="grid grid-cols-[100px_60px_repeat(3,1fr)_90px_110px] gap-1 items-center px-3 py-1.5">
                <div className="text-[13px]">{r.cohort}</div>
                <div className="text-[13px] tabular-nums text-right">{r.ftd}</div>
                <HeatCell value={r.d1} />
                <HeatCell value={r.d7} />
                <HeatCell value={r.d30} />
                <div className="text-[13px] tabular-nums text-right">{(r.secondDepRate * 100).toFixed(1)}%</div>
                <div className="text-[13px] tabular-nums text-right pr-1">{formatMoney(r.d30Ggr, client.currency, { compact: true })}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

function HeatCell({ value }: { value: number }) {
  return (
    <div className="mx-1 py-1.5 rounded text-center text-[13px] tabular-nums" style={{ background: heatColor(value) }}>
      {(value * 100).toFixed(1)}%
    </div>
  );
}

function Stat({ label, value, delta, tone }: { label: string; value: string; delta?: string; tone?: "pos" | "neg" | "warn" }) {
  return (
    <div className="rounded-xl border border-border bg-bg-raised/70 px-4 py-3.5">
      <div className="text-[11px] uppercase tracking-wider text-fg-subtle mb-2">{label}</div>
      <div className="flex items-baseline justify-between gap-2">
        <div className={"text-[22px] font-semibold tracking-tight tabular-nums " + (tone === "neg" ? "text-neg" : tone === "pos" ? "text-pos" : tone === "warn" ? "text-warn" : "")}>{value}</div>
        {delta && <div className="text-2xs text-fg-muted tabular-nums">{delta}</div>}
      </div>
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { ComplianceItem } from "@/lib/adapters/types";

const STATE_TONE = { queue: "warn", "in-review": "info", approved: "pos", rejected: "neg" } as const;
const TYPE_TONE = { KYC: "info", SoW: "warn", RG: "accent", AML: "neg" } as const;

export default function CompliancePage() {
  const { client } = useClient();
  const [rows, setRows] = useState<ComplianceItem[]>([]);

  useEffect(() => {
    adapterFor(client).complianceQueue().then(setRows);
  }, [client]);

  const byType = (t: ComplianceItem["type"]) => rows.filter((r) => r.type === t).length;

  return (
    <>
      <TopBar title="Compliance" subtitle="KYC, SoW, RG, AML queues" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="KYC" value={byType("KYC").toString()} />
          <Stat label="Source of Wealth" value={byType("SoW").toString()} />
          <Stat label="Responsible Gaming" value={byType("RG").toString()} />
          <Stat label="AML" value={byType("AML").toString()} tone="warn" />
        </div>

        <Card>
          <CardHeader title="Open compliance items" subtitle="Routed to MLRO / compliance team" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_90px_120px_110px_90px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Player</div>
              <div>Type</div>
              <div>State</div>
              <div>Due</div>
              <div className="text-right pr-1">Jurisdiction</div>
            </div>
            {rows.map((r) => (
              <div key={r.id} className="grid grid-cols-[1fr_90px_120px_110px_90px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover transition">
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{r.player}</div>
                  <div className="text-2xs text-fg-muted font-mono">{r.id}</div>
                </div>
                <Pill tone={TYPE_TONE[r.type]}>{r.type}</Pill>
                <Pill tone={STATE_TONE[r.state]}>{r.state}</Pill>
                <div className="text-2xs text-fg-muted tabular-nums">{r.dueIn}</div>
                <div className="text-2xs text-fg-muted text-right pr-1">{r.jurisdiction}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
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

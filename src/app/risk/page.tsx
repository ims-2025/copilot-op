"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { FraudCase } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

const SEV_TONE = { low: "neutral", medium: "info", high: "warn", critical: "neg" } as const;

export default function RiskPage() {
  const { client } = useClient();
  const [cases, setCases] = useState<FraudCase[]>([]);
  const [active, setActive] = useState<FraudCase | null>(null);

  useEffect(() => {
    adapterFor(client).fraudCases().then(setCases);
  }, [client]);

  const totalExposure = cases.reduce((s, c) => s + c.exposure, 0);
  const critical = cases.filter((c) => c.severity === "critical").length;

  return (
    <>
      <TopBar title="Risk & Fraud" subtitle={`Active cases, bonus abuse, chargebacks · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Open cases" value={cases.length.toString()} />
          <Stat label="Critical" value={critical.toString()} tone={critical > 0 ? "neg" : undefined} />
          <Stat label="Exposure" value={formatMoney(totalExposure, client.currency, { compact: true })} />
          <Stat label="Chargeback rate 30d" value="0.42%" tone="pos" delta="-0.08pp" />
        </div>

        <Card>
          <CardHeader
            title="Investigation queue"
            subtitle="Patterns clustered by device fingerprint, velocity, geo"
            right={<Pill tone="info">Auto-clustered</Pill>}
          />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_1.4fr_90px_120px_80px_90px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Case</div>
              <div>Pattern</div>
              <div>Severity</div>
              <div>Exposure</div>
              <div>Age</div>
              <div>Status</div>
            </div>
            {cases.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c)}
                className="w-full grid grid-cols-[1fr_1.4fr_90px_120px_80px_90px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left transition"
              >
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{c.player}</div>
                  <div className="text-2xs text-fg-muted font-mono">{c.id}</div>
                </div>
                <div className="text-[13px] truncate">{c.pattern}</div>
                <Pill tone={SEV_TONE[c.severity]}>{c.severity}</Pill>
                <div className="text-[13px] tabular-nums">{formatMoney(c.exposure, client.currency, { compact: true })}</div>
                <div className="text-2xs text-fg-muted tabular-nums">{c.ageHours < 24 ? `${c.ageHours}h` : `${Math.floor(c.ageHours / 24)}d`}</div>
                <Pill tone={c.status === "escalated" ? "neg" : c.status === "investigating" ? "warn" : "info"}>{c.status}</Pill>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={`Case ${active.id}`}
          subtitle={active.pattern}
          fields={[
            { label: "Player", value: active.player },
            { label: "Severity", value: active.severity },
            { label: "Exposure", value: formatMoney(active.exposure, client.currency) },
            { label: "Age", value: `${active.ageHours}h` },
            { label: "Status", value: active.status },
          ]}
          actions={[
            { id: "freeze", label: "Freeze account", description: "Block withdrawals + gameplay pending review", variant: "danger" },
            { id: "escalate", label: "Escalate to MLRO", description: "Notify compliance officer · SAR if needed", variant: "primary" },
            { id: "cluster", label: "Apply to whole cluster", description: "Action all 7 linked accounts" },
            { id: "clear", label: "Clear & close", description: "Mark as false positive" },
          ]}
        />
      )}
    </>
  );
}

function Stat({ label, value, tone, delta }: { label: string; value: string; tone?: "pos" | "neg" | "warn"; delta?: string }) {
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

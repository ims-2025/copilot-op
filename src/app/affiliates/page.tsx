"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { AffiliateRow } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

export default function AffiliatesPage() {
  const { client } = useClient();
  const [rows, setRows] = useState<AffiliateRow[]>([]);
  const [active, setActive] = useState<AffiliateRow | null>(null);

  useEffect(() => {
    adapterFor(client).affiliates().then(setRows);
  }, [client]);

  const totalNgr = rows.reduce((s, r) => s + r.ngr, 0);
  const totalPayout = rows.reduce((s, r) => s + r.payout, 0);
  const blendedRevShare = totalNgr ? totalPayout / totalNgr : 0;

  return (
    <>
      <TopBar title="Affiliates" subtitle={`Partner performance, payouts, attribution · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Active partners" value={rows.filter((r) => r.status === "active").length.toString()} />
          <Stat label="Partner NGR MTD" value={formatMoney(totalNgr, client.currency, { compact: true })} />
          <Stat label="Payouts due" value={formatMoney(totalPayout, client.currency, { compact: true })} tone="warn" />
          <Stat label="Blended revshare" value={`${(blendedRevShare * 100).toFixed(1)}%`} />
        </div>

        <Card>
          <CardHeader title="Partners" subtitle="Sorted by NGR · click for payout actions" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_70px_90px_70px_100px_100px_90px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Partner</div>
              <div>Geo</div>
              <div className="text-right">Clicks</div>
              <div className="text-right">FTDs</div>
              <div className="text-right">NGR</div>
              <div className="text-right">Payout</div>
              <div className="text-right pr-1">Status</div>
            </div>
            {rows.map((r) => (
              <button
                key={r.id}
                onClick={() => setActive(r)}
                className="w-full grid grid-cols-[1fr_70px_90px_70px_100px_100px_90px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left"
              >
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{r.name}</div>
                  <div className="text-2xs text-fg-muted">{(r.earlyRevShare * 100).toFixed(0)}% revshare</div>
                </div>
                <div className="text-2xs text-fg-muted">{r.geo}</div>
                <div className="text-[13px] tabular-nums text-right">{r.clicks.toLocaleString()}</div>
                <div className="text-[13px] tabular-nums text-right">{r.ftds}</div>
                <div className="text-[13px] tabular-nums text-right">{formatMoney(r.ngr, client.currency, { compact: true })}</div>
                <div className="text-[13px] tabular-nums text-right">{formatMoney(r.payout, client.currency, { compact: true })}</div>
                <div className="text-right pr-1">
                  <Pill tone={r.status === "active" ? "pos" : r.status === "paused" ? "neg" : "warn"}>{r.status}</Pill>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={active.name}
          subtitle={`${active.geo} · ${(active.earlyRevShare * 100).toFixed(0)}% revshare`}
          fields={[
            { label: "Clicks", value: active.clicks.toLocaleString() },
            { label: "FTDs", value: active.ftds.toString() },
            { label: "NGR", value: formatMoney(active.ngr, client.currency) },
            { label: "Payout due", value: formatMoney(active.payout, client.currency) },
            { label: "Status", value: active.status },
          ]}
          actions={[
            { id: "pay", label: "Approve payout", description: "Schedule for next bank run", variant: "primary" },
            { id: "negotiate", label: "Renegotiate terms", description: "Open partner manager workflow" },
            { id: "audit", label: "Audit attribution", description: "Pull last 30d click→FTD trail" },
            { id: "pause", label: "Pause partner", description: "Stop attribution + traffic", variant: "danger" },
          ]}
        />
      )}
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

"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { VipPlayer } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

const TIER_TONE = { Gold: "warn", Platinum: "info", Diamond: "accent" } as const;

export default function VipPage() {
  const { client } = useClient();
  const [vips, setVips] = useState<VipPlayer[]>([]);
  const [active, setActive] = useState<VipPlayer | null>(null);

  useEffect(() => {
    adapterFor(client).vipPlayers().then(setVips);
  }, [client]);

  return (
    <>
      <TopBar title="VIP" subtitle={`Host roster, exposure, retention · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="VIPs on roster" value={vips.length.toString()} />
          <Stat label="7d NGR · VIPs" value={formatMoney(vips.reduce((s, v) => s + v.weekNgr, 0), client.currency, { compact: true })} />
          <Stat label="Avg NPS" value="8.4" tone="pos" />
          <Stat label="At-risk VIPs" value={vips.filter((v) => v.riskFlag).length.toString()} tone="warn" />
        </div>

        <Card>
          <CardHeader title="VIP roster" subtitle="Hosts manage their players from here" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_90px_100px_120px_100px_90px_70px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Player</div>
              <div>Tier</div>
              <div>Host</div>
              <div className="text-right">Lifetime NGR</div>
              <div className="text-right">Week NGR</div>
              <div>Last session</div>
              <div className="text-right pr-1">NPS</div>
            </div>
            {vips.map((v) => (
              <button
                key={v.id}
                onClick={() => setActive(v)}
                className="w-full grid grid-cols-[1fr_90px_100px_120px_100px_90px_70px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left"
              >
                <div className="min-w-0">
                  <div className="text-[13px] truncate flex items-center gap-2">
                    <span>{v.alias}</span>
                    {v.riskFlag && <Pill tone="neg">{v.riskFlag}</Pill>}
                  </div>
                  <div className="text-2xs text-fg-muted font-mono">{v.id}</div>
                </div>
                <Pill tone={TIER_TONE[v.tier]}>{v.tier}</Pill>
                <div className="text-2xs text-fg-muted">{v.hostName}</div>
                <div className="text-[13px] tabular-nums text-right">{formatMoney(v.lifetimeNgr, client.currency, { compact: true })}</div>
                <div className="text-[13px] tabular-nums text-right">{formatMoney(v.weekNgr, client.currency, { compact: true })}</div>
                <div className="text-2xs text-fg-muted">{v.lastSession}</div>
                <div className="text-[13px] tabular-nums text-right pr-1">{v.nps ?? "—"}</div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={active.alias}
          subtitle={`${active.tier} · Host ${active.hostName}`}
          fields={[
            { label: "Lifetime NGR", value: formatMoney(active.lifetimeNgr, client.currency) },
            { label: "Week NGR", value: formatMoney(active.weekNgr, client.currency) },
            { label: "Last session", value: active.lastSession },
            { label: "NPS", value: active.nps?.toString() ?? "—" },
            { label: "Risk", value: active.riskFlag ?? "—" },
          ]}
          actions={[
            { id: "personal-offer", label: "Send personal bonus", description: "Customer.io · host-signed message", variant: "primary" },
            { id: "schedule-call", label: "Schedule host call", description: "Books on Sara / Mikko / Lea calendar" },
            { id: "reassign", label: "Reassign host", description: "Move to another VIP host queue" },
            { id: "downgrade", label: "Tier review · downgrade", description: "RG review if recent risk flags", variant: "danger" },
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

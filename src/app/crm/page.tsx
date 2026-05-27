"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { ActionDrawer } from "@/components/ActionDrawer";
import { Pill } from "@/components/Pill";
import { useClient } from "@/components/ClientContext";
import { Megaphone } from "lucide-react";

type Campaign = {
  id: string;
  name: string;
  channel: "email" | "push" | "in-app" | "sms";
  segment: string;
  status: "scheduled" | "running" | "paused" | "completed";
  audience: number;
  ctr: number;
  ggrLift: number;
};

const CAMPAIGNS: Campaign[] = [
  { id: "wb_v3", name: "Winback · 14d dormant", channel: "email", segment: "Dormant 14-30d", status: "paused", audience: 1820, ctr: 0.082, ggrLift: 0.041 },
  { id: "ftd_match", name: "FTD 100% match", channel: "email", segment: "Registered no-FTD", status: "running", audience: 460, ctr: 0.124, ggrLift: 0.18 },
  { id: "vip_invite", name: "VIP host outreach", channel: "in-app", segment: "Gold+", status: "running", audience: 96, ctr: 0.32, ggrLift: 0.22 },
  { id: "rg_nudge", name: "Responsible gaming nudge", channel: "push", segment: "Velocity ↑", status: "running", audience: 312, ctr: 0.044, ggrLift: -0.012 },
  { id: "bonus_cap", name: "Bonus cap reminder", channel: "in-app", segment: "Heavy bonus", status: "scheduled", audience: 540, ctr: 0, ggrLift: 0 },
];

export default function CrmPage() {
  const { client } = useClient();
  const [active, setActive] = useState<Campaign | null>(null);
  const [list, setList] = useState<Campaign[]>([]);

  useEffect(() => {
    setList(CAMPAIGNS);
  }, [client]);

  return (
    <>
      <TopBar title="CRM" subtitle="Campaigns, lifecycle, customer.io status" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Audience reached 7d" value="14,820" delta="+6.2%" />
          <Stat label="Avg CTR 7d" value="9.4%" delta="+0.6pp" />
          <Stat label="Lift on GGR (test)" value="+4.1%" delta="" tone="pos" />
          <Stat label="customer.io health" value="Degraded" tone="warn" delta="1 alert" />
        </div>

        <Card>
          <CardHeader
            title="Active campaigns"
            subtitle="Synced from customer.io · click a row to operate"
            right={<button className="text-2xs px-2.5 py-1 rounded-md border border-accent/40 bg-accent/10 text-accent hover:bg-accent/15"><Megaphone size={11} className="inline mr-1 -mt-0.5" />New campaign</button>}
          />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_120px_140px_90px_80px_80px_90px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Name</div>
              <div>Channel</div>
              <div>Segment</div>
              <div className="text-right">Audience</div>
              <div className="text-right">CTR</div>
              <div className="text-right">GGR lift</div>
              <div className="text-right pr-1">Status</div>
            </div>
            {list.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c)}
                className="w-full grid grid-cols-[1fr_120px_140px_90px_80px_80px_90px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left"
              >
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{c.name}</div>
                  <div className="text-2xs text-fg-muted font-mono">{c.id}</div>
                </div>
                <div className="text-2xs text-fg-muted">{c.channel}</div>
                <div className="text-2xs text-fg-muted">{c.segment}</div>
                <div className="text-[13px] tabular-nums text-right">{c.audience.toLocaleString()}</div>
                <div className="text-[13px] tabular-nums text-right">{(c.ctr * 100).toFixed(1)}%</div>
                <div className={"text-[13px] tabular-nums text-right " + (c.ggrLift > 0 ? "text-pos" : c.ggrLift < 0 ? "text-neg" : "text-fg-muted")}>
                  {c.ggrLift > 0 ? "+" : ""}{(c.ggrLift * 100).toFixed(1)}%
                </div>
                <div className="text-right pr-1">
                  <Pill tone={c.status === "running" ? "pos" : c.status === "paused" ? "warn" : c.status === "scheduled" ? "info" : "neutral"}>{c.status}</Pill>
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
          subtitle={`${active.channel} · ${active.segment} · customer.io`}
          fields={[
            { label: "Audience", value: active.audience.toLocaleString() },
            { label: "CTR", value: `${(active.ctr * 100).toFixed(1)}%` },
            { label: "GGR lift", value: `${active.ggrLift > 0 ? "+" : ""}${(active.ggrLift * 100).toFixed(1)}%` },
            { label: "Status", value: active.status },
          ]}
          actions={[
            { id: "resume", label: "Resume / launch now", description: "Send to customer.io live segment", variant: "primary" },
            { id: "ab", label: "Spin up A/B variant", description: "Clone with 20% traffic split" },
            { id: "pause", label: "Pause campaign", description: "Stop all sends · keep audience snapshot" },
            { id: "audit", label: "View send audit log", description: "Last 1000 events from customer.io webhook" },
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

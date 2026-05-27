"use client";
import { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { AlertItem } from "@/lib/adapters/types";
import { Bell, ShieldAlert, Wallet, ScrollText, Megaphone, Gamepad2, Activity } from "lucide-react";

const SEV_TONE = { critical: "neg", high: "warn", medium: "info", low: "neutral" } as const;
const AREA_ICON = {
  payments: Wallet,
  risk: ShieldAlert,
  compliance: ScrollText,
  crm: Megaphone,
  games: Gamepad2,
  ops: Activity,
};

export default function AlertsPage() {
  const { client } = useClient();
  const [items, setItems] = useState<AlertItem[]>([]);
  const [filter, setFilter] = useState<"all" | "open" | "ack">("all");
  const [active, setActive] = useState<AlertItem | null>(null);

  useEffect(() => {
    adapterFor(client).alerts().then(setItems);
  }, [client]);

  const filtered = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.status === filter);
  }, [items, filter]);

  const counts = {
    all: items.length,
    open: items.filter((i) => i.status === "open").length,
    ack: items.filter((i) => i.status === "ack").length,
  };

  return (
    <>
      <TopBar title="Alerts" subtitle="Anomaly detection across payments, risk, CRM, ops" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Open" value={counts.open.toString()} tone={counts.open > 0 ? "neg" : "pos"} icon={Bell} />
          <Stat label="Acknowledged" value={counts.ack.toString()} tone="warn" />
          <Stat label="MTTR 7d" value="1h 22m" tone="pos" />
          <Stat label="False positive rate" value="6.4%" />
        </div>

        <Card>
          <CardHeader
            title="Alert inbox"
            subtitle="Auto-detected by anomaly + threshold rules · click to act"
            right={
              <div className="flex gap-1">
                {(["all", "open", "ack"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={
                      "text-2xs px-2 py-1 rounded-md border " +
                      (filter === f ? "border-accent/40 bg-accent/10 text-accent" : "border-border bg-bg-elevated text-fg-muted hover:text-fg")
                    }
                  >
                    {f} ({counts[f]})
                  </button>
                ))}
              </div>
            }
          />
          <div className="divide-y divide-border">
            {filtered.map((a) => {
              const Icon = AREA_ICON[a.area] ?? Bell;
              return (
                <button
                  key={a.id}
                  onClick={() => setActive(a)}
                  className="w-full px-5 py-3 flex items-start gap-4 hover:bg-bg-hover text-left transition"
                >
                  <Icon size={16} className="text-fg-muted mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <Pill tone={SEV_TONE[a.severity]}>{a.severity}</Pill>
                      <span className="text-2xs uppercase tracking-wider text-fg-subtle">{a.area}</span>
                      <span className="text-[13px] font-medium truncate">{a.title}</span>
                    </div>
                    <div className="text-2xs text-fg-muted">{a.detail}</div>
                  </div>
                  <div className="text-2xs text-fg-subtle whitespace-nowrap">{a.age}</div>
                  <Pill tone={a.status === "open" ? "neg" : a.status === "ack" ? "warn" : "pos"}>{a.status}</Pill>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-5 py-12 text-center text-2xs text-fg-subtle">No alerts in this view.</div>
            )}
          </div>
        </Card>
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={active.title}
          subtitle={`${active.area} · ${active.severity} · ${active.age}`}
          fields={[
            { label: "Detail", value: active.detail },
            { label: "Status", value: active.status },
            { label: "Assignee", value: active.assignee ?? "—" },
          ]}
          actions={[
            { id: "ack", label: "Acknowledge", description: "Mark as triaged · keeps in dashboard", variant: "primary" },
            { id: "assign", label: "Assign to team", description: "Route to rota: payments / risk / BI / CRM" },
            { id: "runbook", label: "Open runbook", description: "Step-by-step remediation guide" },
            { id: "resolve", label: "Mark resolved", description: "Closes alert · logs to audit trail" },
          ]}
        />
      )}
    </>
  );
}

function Stat({ label, value, delta, tone, icon: Icon }: { label: string; value: string; delta?: string; tone?: "pos" | "neg" | "warn"; icon?: React.ComponentType<{ size?: number; className?: string }> }) {
  return (
    <div className="rounded-xl border border-border bg-bg-raised/70 px-4 py-3.5">
      <div className="text-[11px] uppercase tracking-wider text-fg-subtle mb-2 flex items-center gap-1.5">
        {Icon && <Icon size={11} />}
        {label}
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <div className={"text-[22px] font-semibold tracking-tight tabular-nums " + (tone === "neg" ? "text-neg" : tone === "pos" ? "text-pos" : tone === "warn" ? "text-warn" : "")}>{value}</div>
        {delta && <div className="text-2xs text-fg-muted tabular-nums">{delta}</div>}
      </div>
    </div>
  );
}

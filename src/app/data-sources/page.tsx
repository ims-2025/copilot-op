"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { DataSource } from "@/lib/adapters/types";
import { Plug } from "lucide-react";
import { relativeTime } from "@/lib/formatters";

const STATUS_TONE = { healthy: "pos", degraded: "warn", stale: "warn", down: "neg" } as const;

export default function DataSourcesPage() {
  const { client } = useClient();
  const [sources, setSources] = useState<DataSource[]>([]);
  const [active, setActive] = useState<DataSource | null>(null);

  useEffect(() => {
    adapterFor(client).dataSources().then(setSources);
  }, [client]);

  const healthy = sources.filter((s) => s.status === "healthy").length;
  const degraded = sources.filter((s) => s.status === "degraded" || s.status === "stale").length;
  const down = sources.filter((s) => s.status === "down").length;

  return (
    <>
      <TopBar title="Data sources" subtitle="Casino platform, analytics DB, customer.io, PSPs, KYC" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Total connectors" value={sources.length.toString()} icon={Plug} />
          <Stat label="Healthy" value={healthy.toString()} tone="pos" />
          <Stat label="Degraded / stale" value={degraded.toString()} tone="warn" />
          <Stat label="Down" value={down.toString()} tone={down ? "neg" : "pos"} />
        </div>

        <Card>
          <CardHeader title="Connectors" subtitle="Last sync, lag, error rate · click for runbook" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_140px_100px_90px_110px_120px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Source</div>
              <div>Type</div>
              <div>Status</div>
              <div className="text-right">Lag</div>
              <div className="text-right">Err rate</div>
              <div className="text-right pr-1">Rows today</div>
            </div>
            {sources.map((s) => (
              <button
                key={s.id}
                onClick={() => setActive(s)}
                className="w-full grid grid-cols-[1fr_140px_100px_90px_110px_120px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left"
              >
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{s.name}</div>
                  <div className="text-2xs text-fg-muted">Last sync {relativeTime(new Date(s.lastSync))}</div>
                </div>
                <div className="text-2xs text-fg-muted">{s.type}</div>
                <Pill tone={STATUS_TONE[s.status]}>{s.status}</Pill>
                <div className="text-2xs tabular-nums text-right text-fg-muted">{formatLag(s.lagSeconds)}</div>
                <div className={"text-2xs tabular-nums text-right " + (s.errorRate > 0.01 ? "text-warn" : "text-fg-muted")}>
                  {(s.errorRate * 100).toFixed(2)}%
                </div>
                <div className="text-[13px] tabular-nums text-right pr-1">{s.rowsToday.toLocaleString()}</div>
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
          subtitle={`${active.type} · ${active.schemaVersion}`}
          fields={[
            { label: "Status", value: active.status },
            { label: "Last sync", value: relativeTime(new Date(active.lastSync)) },
            { label: "Lag", value: formatLag(active.lagSeconds) },
            { label: "Error rate", value: `${(active.errorRate * 100).toFixed(2)}%` },
            { label: "Rows today", value: active.rowsToday.toLocaleString() },
            { label: "Schema", value: active.schemaVersion },
          ]}
          actions={[
            { id: "resync", label: "Force resync", description: "Backfill last 6h · safe operation", variant: "primary" },
            { id: "credentials", label: "Rotate credentials", description: "Generate new API key, deploy to adapter" },
            { id: "runbook", label: "Open connector runbook", description: "Troubleshoot lag / auth / schema issues" },
            { id: "disable", label: "Disable connector", description: "Stops ingestion · data goes stale", variant: "danger" },
          ]}
        />
      )}
    </>
  );
}

function formatLag(s: number) {
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  return `${Math.floor(s / 3600)}h`;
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

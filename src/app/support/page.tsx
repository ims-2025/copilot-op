"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { Pill } from "@/components/Pill";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { SupportRow } from "@/lib/adapters/types";

const PRIO = { low: "neutral", medium: "info", high: "warn", urgent: "neg" } as const;

export default function SupportPage() {
  const { client } = useClient();
  const [rows, setRows] = useState<SupportRow[]>([]);

  useEffect(() => {
    adapterFor(client).supportQueue().then(setRows);
  }, [client]);

  const open = rows.filter((r) => r.status === "open").length;
  const csatRows = rows.filter((r) => r.csat !== undefined);
  const csat = csatRows.length ? csatRows.reduce((s, r) => s + (r.csat ?? 0), 0) / csatRows.length : 0;

  return (
    <>
      <TopBar title="Support" subtitle="Tickets, SLA, CSAT" />
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-4 gap-3">
          <Stat label="Open tickets" value={open.toString()} />
          <Stat label="Avg first response" value="2m 14s" tone="pos" />
          <Stat label="Resolution rate 7d" value="92.4%" delta="+1.1pp" />
          <Stat label="Avg CSAT" value={csat ? csat.toFixed(1) : "—"} tone="pos" />
        </div>
        <Card>
          <CardHeader title="Live queue" subtitle="Inbound across chat, email, phone" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_90px_90px_90px_90px_70px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Subject</div>
              <div>Channel</div>
              <div>Priority</div>
              <div>Age</div>
              <div>Status</div>
              <div className="text-right pr-1">CSAT</div>
            </div>
            {rows.map((r) => (
              <div key={r.id} className="grid grid-cols-[1fr_90px_90px_90px_90px_70px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover transition">
                <div className="min-w-0">
                  <div className="text-[13px] truncate">{r.subject}</div>
                  <div className="text-2xs text-fg-muted font-mono">{r.id}</div>
                </div>
                <div className="text-2xs text-fg-muted">{r.channel}</div>
                <Pill tone={PRIO[r.priority]}>{r.priority}</Pill>
                <div className="text-2xs text-fg-muted tabular-nums">{r.ageMin}m</div>
                <Pill tone={r.status === "open" ? "info" : r.status === "waiting" ? "warn" : "pos"}>{r.status}</Pill>
                <div className="text-[13px] tabular-nums text-right pr-1">{r.csat ?? "—"}</div>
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

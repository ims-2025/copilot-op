"use client";
import { useState } from "react";
import { ActionDrawer } from "./ActionDrawer";
import type { TopDepositor } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

const TIER_COLOR: Record<TopDepositor["tier"], string> = {
  Bronze: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  Silver: "text-zinc-300 bg-zinc-300/10 border-zinc-300/20",
  Gold: "text-yellow-300 bg-yellow-300/10 border-yellow-300/20",
  Platinum: "text-sky-300 bg-sky-300/10 border-sky-300/20",
  Diamond: "text-fuchsia-300 bg-fuchsia-300/10 border-fuchsia-300/20",
};

export function TopDepositors({ rows, currency }: { rows: TopDepositor[]; currency: string }) {
  const [active, setActive] = useState<TopDepositor | null>(null);
  return (
    <>
      <div className="px-2 pb-2">
        <div className="grid grid-cols-[28px_1fr_56px_auto_auto] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
          <div></div>
          <div>Player</div>
          <div>Geo</div>
          <div className="text-right">Lifetime</div>
          <div className="text-right pr-1">GGR contrib</div>
        </div>
        {rows.slice(0, 10).map((r, i) => (
          <button
            key={r.id}
            onClick={() => setActive(r)}
            className="w-full grid grid-cols-[28px_1fr_56px_auto_auto] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left transition"
          >
            <div className="text-2xs text-fg-subtle tabular-nums">{i + 1}</div>
            <div className="min-w-0">
              <div className="text-[13px] truncate flex items-center gap-2">
                <span>{r.alias}</span>
                {r.riskFlag && (
                  <span className={`text-2xs px-1 py-0.5 rounded border ${r.riskFlag === "high" ? "text-neg border-neg/30 bg-neg/10" : "text-warn border-warn/30 bg-warn/10"}`}>
                    {r.riskFlag === "high" ? "high risk" : "elevated"}
                  </span>
                )}
              </div>
              <div className="text-2xs text-fg-muted flex items-center gap-1.5">
                <span className={`text-2xs px-1 py-0 rounded border ${TIER_COLOR[r.tier]}`}>{r.tier}</span>
                <span>· last seen {r.lastSeenMin}m ago</span>
              </div>
            </div>
            <div className="text-2xs text-fg-muted">{r.country}</div>
            <div className="text-[13px] tabular-nums text-right">{formatMoney(r.lifetimeDeposits, currency, { compact: true })}</div>
            <div className="text-[13px] tabular-nums text-right pr-1 text-fg-muted">{formatMoney(r.ggrContribution, currency, { compact: true })}</div>
          </button>
        ))}
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={active.alias}
          subtitle={`${active.tier} · ${active.country} · last seen ${active.lastSeenMin}m ago`}
          fields={[
            { label: "Lifetime deposits", value: formatMoney(active.lifetimeDeposits, currency) },
            { label: "GGR contribution", value: formatMoney(active.ggrContribution, currency) },
            { label: "Risk flag", value: active.riskFlag ?? "—" },
            { label: "Player ID", value: <span className="font-mono text-2xs">{active.id}</span> },
          ]}
          actions={[
            { id: "vip-host", label: "Assign VIP host", description: "Route to CRM · open host queue", variant: "primary" },
            { id: "bonus", label: "Offer reactivation bonus", description: "Trigger customer.io campaign · 25% match" },
            { id: "freeze", label: "Place 24h cooldown", description: "Reverse-action: requires RG team approval", variant: "danger" },
            { id: "open-profile", label: "Open full player profile" },
          ]}
        />
      )}
    </>
  );
}

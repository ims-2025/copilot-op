"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { GameRow } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";
import { Pill } from "@/components/Pill";

export default function GamesPage() {
  const { client } = useClient();
  const [rows, setRows] = useState<GameRow[]>([]);

  useEffect(() => {
    adapterFor(client).topGames().then(setRows);
  }, [client]);

  return (
    <>
      <TopBar title="Games" subtitle={`Performance, RTP drift, provider mix · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <Card>
          <CardHeader title="Top games · last 7d" subtitle="Sorted by GGR · trend vs prior 7d" />
          <div className="px-2 pb-3">
            <div className="grid grid-cols-[1fr_140px_110px_110px_90px_80px_80px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
              <div>Title</div>
              <div>Provider</div>
              <div className="text-right">GGR</div>
              <div className="text-right">Rounds</div>
              <div className="text-right">RTP</div>
              <div className="text-right">Players</div>
              <div className="text-right pr-1">Trend</div>
            </div>
            {rows.map((r) => (
              <div key={r.id} className="grid grid-cols-[1fr_140px_110px_110px_90px_80px_80px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover transition">
                <div className="text-[13px] truncate">{r.title}</div>
                <div className="text-2xs text-fg-muted">{r.provider}</div>
                <div className="text-[13px] tabular-nums text-right">{formatMoney(r.ggr, client.currency, { compact: true })}</div>
                <div className="text-[13px] tabular-nums text-right">{r.rounds.toLocaleString()}</div>
                <div className="text-right">
                  <Pill tone={r.rtp > 96 ? "warn" : r.rtp < 94.5 ? "info" : "neutral"}>{r.rtp.toFixed(1)}%</Pill>
                </div>
                <div className="text-[13px] tabular-nums text-right">{r.uniquePlayers}</div>
                <div className={"text-[13px] tabular-nums text-right pr-1 " + (r.trend > 0 ? "text-pos" : r.trend < 0 ? "text-neg" : "text-fg-muted")}>
                  {r.trend > 0 ? "+" : ""}{r.trend.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

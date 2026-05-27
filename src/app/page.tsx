"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { KpiTile } from "@/components/KpiTile";
import { Card, CardHeader } from "@/components/Card";
import { RevenueChart } from "@/components/charts/RevenueChart";
import { TopDepositors } from "@/components/TopDepositors";
import { AlertsStrip } from "@/components/AlertsStrip";
import { SectionStrip } from "@/components/SectionStrip";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { AlertItem, Kpi, TimeseriesPoint, TopDepositor } from "@/lib/adapters/types";
import { formatMoney, formatPercent } from "@/lib/formatters";

export default function OverviewPage() {
  const { client } = useClient();
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [series, setSeries] = useState<TimeseriesPoint[]>([]);
  const [depositors, setDepositors] = useState<TopDepositor[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    const a = adapterFor(client);
    a.overviewKpis().then(setKpis);
    a.revenueSeries().then(setSeries);
    a.topDepositors().then(setDepositors);
    a.alerts().then(setAlerts);
  }, [client]);

  const ggr = kpis.find((k) => k.key === "ggr_7d");
  const ftds = kpis.find((k) => k.key === "ftds_7d");
  const hold = kpis.find((k) => k.key === "hold_7d");
  const openAlerts = alerts.filter((a) => a.status !== "resolved").length;

  return (
    <>
      <TopBar title="Overview" subtitle={`${client.name} · Operator cockpit · ${client.vertical} vertical`} />
      <div className="p-6 space-y-5">
        <SectionStrip
          items={[
            ggr ? `GGR ${ggr.delta && ggr.delta > 0 ? "+" : ""}${ggr.delta?.toFixed(1)}% vs prior · ${ggr.formatted}` : "",
            ftds ? `${ftds.formatted} FTDs (${ftds.delta?.toFixed(1)}%)` : "",
            `${openAlerts} alerts open`,
            hold ? `Hold ${formatPercent((hold.value as number), 1)}` : "",
          ].filter(Boolean)}
        />

        <div className="grid grid-cols-5 gap-3">
          {kpis.map((k) => (
            <KpiTile key={k.key} kpi={k} />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-5">
          <Card className="col-span-2">
            <CardHeader
              title="Revenue"
              subtitle={`GGR / NGR / Turnover · last 14d · LIVE`}
              right={<Legend currency={client.currency} />}
            />
            <RevenueChart data={series} currency={client.currency} />
          </Card>
          <Card>
            <CardHeader title="Top depositors" subtitle="10 largest by lifetime deposits · LIVE" />
            <TopDepositors rows={depositors} currency={client.currency} />
          </Card>
        </div>

        <AlertsStrip alerts={alerts} />
      </div>
    </>
  );
}

function Legend({ currency }: { currency: string }) {
  return (
    <div className="flex items-center gap-3 text-2xs text-fg-muted pr-1">
      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-accent" /> GGR</span>
      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-info" /> NGR</span>
      <span className="text-fg-subtle ml-1">· {currency}</span>
    </div>
  );
}

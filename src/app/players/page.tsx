"use client";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { TopDepositors } from "@/components/TopDepositors";
import { KpiRow } from "@/components/KpiRow";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { Kpi, TopDepositor } from "@/lib/adapters/types";

export default function PlayersPage() {
  const { client } = useClient();
  const [rows, setRows] = useState<TopDepositor[]>([]);
  const [kpis, setKpis] = useState<Kpi[]>([]);

  useEffect(() => {
    const a = adapterFor(client);
    a.topDepositors(20).then(setRows);
    a.overviewKpis().then((all) =>
      setKpis(all.filter((k) => ["registered", "active_7d", "active_bettors_7d", "active_bettors_30d", "signups_7d", "signups_30d"].includes(k.key)))
    );
  }, [client]);

  return (
    <>
      <TopBar title="Players" subtitle={`Search, segments, top depositors · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <KpiRow kpis={kpis} cols={6} />
        <Card>
          <CardHeader title="Top depositors" subtitle="Lifetime view · click row for actions" />
          <TopDepositors rows={rows} currency={client.currency} />
        </Card>
      </div>
    </>
  );
}

import { KpiTile } from "./KpiTile";
import type { Kpi } from "@/lib/adapters/types";

export function KpiRow({ kpis, cols = 5 }: { kpis: Kpi[]; cols?: number }) {
  const colsClass: Record<number, string> = {
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6",
  };
  return (
    <div className={`grid ${colsClass[cols] ?? "grid-cols-5"} gap-3`}>
      {kpis.map((k) => (
        <KpiTile key={k.key} kpi={k} />
      ))}
    </div>
  );
}

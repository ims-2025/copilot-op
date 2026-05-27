import { cn } from "@/lib/cn";
import type { Kpi } from "@/lib/adapters/types";

export function KpiTile({ kpi }: { kpi: Kpi }) {
  const delta = kpi.delta ?? 0;
  const sign = delta > 0 ? "+" : "";
  const isUp = delta > 0;
  const isDown = delta < 0;
  const showDelta = Math.abs(delta) > 0.0001;

  return (
    <div className="group relative rounded-xl border border-border bg-bg-raised/70 px-4 py-3.5 hover:border-border-strong transition">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="text-[11px] uppercase tracking-wider text-fg-subtle">{kpi.label}</div>
        {kpi.live && (
          <span className="inline-flex items-center gap-1 text-2xs text-pos/90 bg-pos/10 border border-pos/20 px-1.5 py-0.5 rounded-full">
            <span className="h-1 w-1 rounded-full bg-pos" /> LIVE
          </span>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-[22px] font-semibold tracking-tight tabular-nums truncate">{kpi.formatted}</div>
        {showDelta && (
          <div
            className={cn(
              "text-2xs tabular-nums flex items-center gap-0.5",
              isUp ? "text-pos" : isDown ? "text-neg" : "text-fg-subtle"
            )}
          >
            <Arrow up={isUp} down={isDown} />
            {sign}
            {delta.toFixed(1)}%
          </div>
        )}
        {!showDelta && <div className="text-2xs text-fg-subtle tabular-nums">0.0%</div>}
      </div>
    </div>
  );
}

function Arrow({ up, down }: { up: boolean; down: boolean }) {
  if (!up && !down) return null;
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" className="opacity-80">
      {up ? <path d="M1 7L7 1M7 1V5M7 1H3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /> : <path d="M1 1l6 6M7 7V3M7 7H3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  );
}

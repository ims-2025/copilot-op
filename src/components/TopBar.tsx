"use client";
import { useEffect, useState } from "react";
import { ChevronDown, RefreshCw, Sparkles } from "lucide-react";
import { useClient } from "./ClientContext";
import { cn } from "@/lib/cn";

type Filter = { label: string; value: string; options: string[] };

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { client } = useClient();
  const [now, setNow] = useState(0);
  const [compare, setCompare] = useState(false);
  const [filters, setFilters] = useState<Filter[]>([]);

  useEffect(() => {
    setFilters([
      { label: "Date", value: "30d", options: ["Today", "7d", "30d", "90d", "MTD", "YTD"] },
      { label: "Brand", value: client.brands[0], options: client.brands },
      { label: "Currency", value: client.currency, options: ["EUR", "USD", "GBP", "SEK"] },
      { label: "Geo", value: client.geos[0], options: client.geos },
      { label: "Segment", value: "All", options: client.segments },
      { label: "Channel", value: client.channels[0], options: client.channels },
      { label: "Device", value: "All", options: ["All", "Mobile", "Desktop", "Tablet"] },
    ]);
  }, [client]);

  useEffect(() => {
    const id = setInterval(() => setNow((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="border-b border-border bg-bg/80 backdrop-blur sticky top-0 z-20">
      <div className="px-6 py-3.5 flex items-center gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-[15px] font-semibold tracking-tight">{title}</h1>
            <span className="inline-flex items-center gap-1 text-2xs px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent uppercase tracking-wider">
              <Sparkles size={10} /> Demo data
            </span>
          </div>
          {subtitle && <div className="text-2xs text-fg-muted mt-0.5">{subtitle}</div>}
        </div>
        <div className="ml-auto flex items-center gap-3 text-2xs text-fg-muted">
          <span className="flex items-center gap-1.5"><span className="pulse-dot" /> Live · updated {((now % 60))}s ago</span>
          <button className="p-1.5 rounded-md hover:bg-bg-hover text-fg-muted" title="Force refresh">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>
      <div className="px-6 pb-3 flex items-center gap-2 flex-wrap">
        {filters.map((f, i) => (
          <FilterChip
            key={f.label}
            filter={f}
            onChange={(v) => {
              setFilters((arr) => arr.map((x, idx) => (idx === i ? { ...x, value: v } : x)));
            }}
          />
        ))}
        <button
          onClick={() => setCompare((c) => !c)}
          className={cn(
            "text-2xs px-2.5 py-1 rounded-md border transition",
            compare
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-border bg-bg-elevated text-fg-muted hover:text-fg"
          )}
        >
          Compare · {compare ? "on" : "off"}
        </button>
        <button
          onClick={() => setFilters((arr) => arr.map((f) => ({ ...f, value: f.options[0] })))}
          className="text-2xs px-2.5 py-1 rounded-md border border-border bg-bg-elevated text-fg-muted hover:text-fg"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function FilterChip({ filter, onChange }: { filter: Filter; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <div className="flex items-center gap-1.5 text-2xs px-2.5 py-1 rounded-md border border-border bg-bg-elevated">
        <span className="text-fg-subtle">{filter.label}</span>
        <select
          value={filter.value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-transparent pr-3 font-medium text-fg outline-none cursor-pointer"
        >
          {filter.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown size={11} className="text-fg-subtle -ml-3 pointer-events-none" />
      </div>
    </div>
  );
}

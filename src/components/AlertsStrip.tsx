"use client";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { AlertItem } from "@/lib/adapters/types";

const SEV_COLOR: Record<AlertItem["severity"], string> = {
  critical: "text-neg border-neg/30 bg-neg/10",
  high: "text-warn border-warn/30 bg-warn/10",
  medium: "text-info border-info/30 bg-info/10",
  low: "text-fg-muted border-border bg-bg-elevated",
};

export function AlertsStrip({ alerts }: { alerts: AlertItem[] }) {
  const top = alerts.slice(0, 3);
  return (
    <Link
      href="/alerts"
      className="block rounded-xl border border-border bg-bg-raised/70 hover:border-border-strong transition"
    >
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
        <AlertTriangle size={14} className="text-warn" />
        <div className="text-[13px] font-medium">{alerts.filter((a) => a.status !== "resolved").length} alerts open</div>
        <div className="ml-auto text-2xs text-fg-muted">View all →</div>
      </div>
      <div className="divide-y divide-border">
        {top.map((a) => (
          <div key={a.id} className="px-4 py-2.5 flex items-center gap-3">
            <span className={`text-2xs uppercase tracking-wider px-1.5 py-0.5 rounded border ${SEV_COLOR[a.severity]}`}>{a.severity}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] truncate">{a.title}</div>
              <div className="text-2xs text-fg-muted truncate">{a.detail}</div>
            </div>
            <div className="text-2xs text-fg-subtle">{a.age}</div>
          </div>
        ))}
      </div>
    </Link>
  );
}

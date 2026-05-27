"use client";
import { useEffect, useMemo, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { Card, CardHeader } from "@/components/Card";
import { KpiRow } from "@/components/KpiRow";
import { Pill } from "@/components/Pill";
import { ActionDrawer } from "@/components/ActionDrawer";
import { useClient } from "@/components/ClientContext";
import { adapterFor } from "@/lib/adapters/demo";
import type { Kpi, PendingWithdrawal } from "@/lib/adapters/types";
import { formatMoney } from "@/lib/formatters";

export default function PaymentsPage() {
  const { client } = useClient();
  const [kpis, setKpis] = useState<Kpi[]>([]);
  const [withdrawals, setWithdrawals] = useState<PendingWithdrawal[]>([]);
  const [active, setActive] = useState<PendingWithdrawal | null>(null);

  useEffect(() => {
    const a = adapterFor(client);
    a.overviewKpis().then((all) => {
      setKpis(all.filter((k) => ["deposits_bo", "wd_approved", "bonus_ratio", "ftds_7d", "balances"].includes(k.key)));
    });
    a.pendingWithdrawals().then(setWithdrawals);
  }, [client]);

  const pendingTotal = useMemo(() => withdrawals.reduce((s, w) => s + w.amount, 0), [withdrawals]);
  const slaBreached = withdrawals.filter((w) => w.ageMin > 240).length;

  return (
    <>
      <TopBar title="Payments" subtitle={`Deposits, withdrawals, PSP health · ${client.currency}`} />
      <div className="p-6 space-y-5">
        <KpiRow kpis={kpis} cols={5} />

        <div className="grid grid-cols-3 gap-5">
          <Card className="col-span-2">
            <CardHeader
              title={`Withdrawal queue · ${withdrawals.length} pending`}
              subtitle={`Total exposure ${formatMoney(pendingTotal, client.currency)} · ${slaBreached} over 4h SLA`}
              right={<Pill tone={slaBreached ? "neg" : "pos"}>{slaBreached ? "SLA breached" : "Within SLA"}</Pill>}
            />
            <div className="px-2 pb-3">
              <div className="grid grid-cols-[1fr_80px_90px_70px_70px_70px] text-2xs uppercase tracking-wider text-fg-subtle px-3 py-1.5">
                <div>Player</div>
                <div>Amount</div>
                <div>Method</div>
                <div>Age</div>
                <div>KYC</div>
                <div className="text-right pr-1">Risk</div>
              </div>
              {withdrawals.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setActive(w)}
                  className="w-full grid grid-cols-[1fr_80px_90px_70px_70px_70px] gap-2 items-center px-3 py-2 rounded-md hover:bg-bg-hover text-left transition"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] truncate">{w.player}</div>
                    <div className="text-2xs text-fg-muted flex gap-1 flex-wrap mt-0.5">
                      {w.flags.length > 0 ? w.flags.map((f) => <Pill key={f} tone="warn">{f}</Pill>) : <span className="text-fg-subtle">no flags</span>}
                    </div>
                  </div>
                  <div className="text-[13px] tabular-nums">{formatMoney(w.amount, client.currency, { compact: true })}</div>
                  <div className="text-2xs text-fg-muted">{w.method}</div>
                  <div className={"text-2xs tabular-nums " + (w.ageMin > 240 ? "text-neg" : "text-fg-muted")}>
                    {w.ageMin < 60 ? `${w.ageMin}m` : `${Math.floor(w.ageMin / 60)}h ${w.ageMin % 60}m`}
                  </div>
                  <div>
                    <Pill tone={w.kycStatus === "verified" ? "pos" : w.kycStatus === "pending" ? "warn" : "neg"}>{w.kycStatus}</Pill>
                  </div>
                  <div className="text-right text-2xs tabular-nums pr-1">
                    <span className={w.riskScore > 70 ? "text-neg" : w.riskScore > 40 ? "text-warn" : "text-fg-muted"}>{w.riskScore}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="PSP health" subtitle="Last hour · throughput & error rate" />
            <div className="px-5 pb-4 space-y-3">
              {[
                { name: "Trustly", status: "degraded", thr: "98%", err: "4.1%" },
                { name: "VISA / MC", status: "healthy", thr: "100%", err: "0.2%" },
                { name: "Skrill", status: "healthy", thr: "99%", err: "0.4%" },
                { name: "Pay N Play", status: "healthy", thr: "97%", err: "0.6%" },
                { name: "Apple Pay", status: "healthy", thr: "100%", err: "0%" },
              ].map((p) => (
                <div key={p.name} className="flex items-center gap-3 py-1.5">
                  <div className="text-[13px] flex-1">{p.name}</div>
                  <div className="text-2xs text-fg-muted tabular-nums w-12 text-right">{p.thr}</div>
                  <div className={"text-2xs tabular-nums w-12 text-right " + (p.status === "degraded" ? "text-warn" : "text-fg-muted")}>{p.err}</div>
                  <Pill tone={p.status === "healthy" ? "pos" : "warn"}>{p.status}</Pill>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {active && (
        <ActionDrawer
          open
          onClose={() => setActive(null)}
          title={`Withdrawal · ${active.player}`}
          subtitle={`${active.id} · ${active.method}`}
          fields={[
            { label: "Amount", value: formatMoney(active.amount, client.currency) },
            { label: "Method", value: active.method },
            { label: "Age in queue", value: active.ageMin < 60 ? `${active.ageMin}m` : `${Math.floor(active.ageMin / 60)}h ${active.ageMin % 60}m` },
            { label: "KYC status", value: active.kycStatus },
            { label: "Risk score", value: active.riskScore.toString() },
            { label: "Flags", value: active.flags.length ? active.flags.join(", ") : "—" },
          ]}
          actions={[
            { id: "approve", label: "Approve & release", description: "Confirm KYC, dispatch payout to PSP", variant: "primary" },
            { id: "hold", label: "Hold for review", description: "Move to risk team queue · 24h SLA" },
            { id: "request-doc", label: "Request additional KYC document", description: "Trigger Veriff request + customer.io message" },
            { id: "reject", label: "Reject withdrawal", description: "Reverses funds to player balance", variant: "danger" },
          ]}
        />
      )}
    </>
  );
}

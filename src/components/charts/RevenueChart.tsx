"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TimeseriesPoint } from "@/lib/adapters/types";

export function RevenueChart({ data, currency }: { data: TimeseriesPoint[]; currency: string }) {
  return (
    <div className="h-[260px] px-2 pb-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 8, right: 16, top: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="ggrFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ae67b" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#9ae67b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ngrFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1c1c22" vertical={false} />
          <XAxis dataKey="t" stroke="#6b6b75" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis
            stroke="#6b6b75"
            tick={{ fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v) => Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(v)}
          />
          <Tooltip
            cursor={{ stroke: "#3a3a44", strokeDasharray: 2 }}
            contentStyle={{ background: "#111114", border: "1px solid #26262d", borderRadius: 8, fontSize: 11, padding: "8px 10px" }}
            labelStyle={{ color: "#9b9ba3", marginBottom: 4 }}
            formatter={(value: number, name: string) => [
              new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(value),
              name,
            ]}
          />
          <Area type="monotone" dataKey="ggr" name="GGR" stroke="#9ae67b" strokeWidth={2} fill="url(#ggrFill)" />
          <Area type="monotone" dataKey="ngr" name="NGR" stroke="#60a5fa" strokeWidth={1.5} fill="url(#ngrFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  ShieldAlert,
  Users,
  Crown,
  Megaphone,
  Gamepad2,
  Headphones,
  ScrollText,
  Bell,
  LineChart,
  Plug,
} from "lucide-react";
import { useClient } from "./ClientContext";
import { cn } from "@/lib/cn";

const NAV: { href: string; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; group?: string }[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/risk", label: "Risk & Fraud", icon: ShieldAlert },
  { href: "/crm", label: "CRM", icon: Megaphone },
  { href: "/crm/vip", label: "VIP", icon: Crown, group: "child" },
  { href: "/affiliates", label: "Affiliates", icon: LineChart },
  { href: "/players", label: "Players", icon: Users },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/support", label: "Support", icon: Headphones },
  { href: "/compliance", label: "Compliance", icon: ScrollText },
];

const COCKPIT: typeof NAV = [
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/cohorts", label: "Cohorts", icon: LineChart },
  { href: "/data-sources", label: "Data sources", icon: Plug },
];

export function Sidebar() {
  const pathname = usePathname();
  const { client, clients, setClientId } = useClient();

  return (
    <aside className="w-[232px] shrink-0 border-r border-border bg-bg-raised/60 flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2.5 mb-3">
          <div
            className="h-9 w-9 rounded-lg grid place-items-center font-semibold text-black"
            style={{ background: client.accent }}
          >
            {client.initial}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{client.name}</div>
            <div className="text-2xs uppercase tracking-wider text-fg-subtle">Operator cockpit</div>
          </div>
        </div>
        <div className="relative">
          <select
            value={client.id}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full appearance-none bg-bg-elevated border border-border rounded-md px-2.5 py-1.5 text-xs pr-7 focus:border-accent outline-none cursor-pointer"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                Switch · {c.name}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-fg-subtle" width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        <div className="px-3 text-2xs uppercase tracking-wider text-fg-subtle mb-1.5">Business</div>
        {NAV.map((n) => {
          const active = pathname === n.href;
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-2.5 text-sm px-3 py-1.5 mx-2 rounded-md transition",
                n.group === "child" && "ml-6",
                active
                  ? "bg-bg-hover text-fg"
                  : "text-fg-muted hover:bg-bg-hover hover:text-fg"
              )}
            >
              <Icon size={n.group === "child" ? 14 : 15} className={active ? "text-accent" : ""} />
              <span>{n.label}</span>
            </Link>
          );
        })}

        <div className="px-3 text-2xs uppercase tracking-wider text-fg-subtle mt-5 mb-1.5">Cockpit</div>
        {COCKPIT.map((n) => {
          const active = pathname === n.href;
          const Icon = n.icon;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-2.5 text-sm px-3 py-1.5 mx-2 rounded-md transition",
                active
                  ? "bg-bg-hover text-fg"
                  : "text-fg-muted hover:bg-bg-hover hover:text-fg"
              )}
            >
              <Icon size={15} className={active ? "text-accent" : ""} />
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3 text-2xs text-fg-subtle leading-relaxed">
        <div className="flex items-center gap-1.5 mb-1.5">
          <span className="pulse-dot" />
          <span>Connected · {client.shortName} stack</span>
        </div>
        <div>v0.1 · demo data · adapter ready for live wiring</div>
      </div>
    </aside>
  );
}

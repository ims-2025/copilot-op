"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type Action = {
  id: string;
  label: string;
  description?: string;
  variant?: "primary" | "neutral" | "danger";
};

export type ActionDrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  fields?: { label: string; value: React.ReactNode }[];
  actions: Action[];
  onAction?: (id: string) => void;
};

export function ActionDrawer({ open, onClose, title, subtitle, fields = [], actions, onAction }: ActionDrawerProps) {
  const [confirmed, setConfirmed] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setConfirmed(null);
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-[420px] bg-bg-raised border-l border-border shadow-2xl flex flex-col">
        <div className="flex items-start gap-3 px-5 py-4 border-b border-border">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold tracking-tight">{title}</div>
            {subtitle && <div className="text-2xs text-fg-muted mt-0.5">{subtitle}</div>}
          </div>
          <button onClick={onClose} className="p-1 rounded-md hover:bg-bg-hover text-fg-muted">
            <X size={15} />
          </button>
        </div>
        <div className="px-5 py-4 flex-1 overflow-y-auto">
          {fields.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 mb-5">
              {fields.map((f, i) => (
                <div key={i}>
                  <div className="text-2xs uppercase tracking-wider text-fg-subtle mb-1">{f.label}</div>
                  <div className="text-sm tabular-nums">{f.value}</div>
                </div>
              ))}
            </div>
          )}
          <div className="text-2xs text-fg-subtle leading-relaxed">
            Actions are stubbed in demo mode — production adapters will route to the casino platform, customer.io, KYC provider, etc.
          </div>
          {confirmed && (
            <div className="mt-4 px-3 py-2 rounded-md border border-pos/30 bg-pos/10 text-pos text-2xs">
              Queued · <span className="text-fg">{confirmed}</span> · would dispatch to upstream adapter
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-border space-y-2">
          {actions.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                onAction?.(a.id);
                setConfirmed(a.label);
              }}
              className={
                "w-full text-left px-3 py-2.5 rounded-lg border text-sm flex items-start gap-3 transition " +
                (a.variant === "danger"
                  ? "border-neg/30 bg-neg/10 hover:bg-neg/15 text-neg"
                  : a.variant === "primary"
                  ? "border-accent/40 bg-accent/10 hover:bg-accent/15 text-accent"
                  : "border-border bg-bg-elevated hover:bg-bg-hover text-fg")
              }
            >
              <div className="flex-1">
                <div className="font-medium">{a.label}</div>
                {a.description && <div className="text-2xs opacity-80 mt-0.5">{a.description}</div>}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

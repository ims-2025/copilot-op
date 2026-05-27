import { Sparkles } from "lucide-react";

export function SectionStrip({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-bg-raised/70 text-2xs text-fg-muted">
      <Sparkles size={12} className="text-accent" />
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-2">
          <span>{it}</span>
          {i < items.length - 1 && <span className="text-fg-subtle">·</span>}
        </span>
      ))}
    </div>
  );
}

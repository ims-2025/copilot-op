import { cn } from "@/lib/cn";

type Tone = "neutral" | "pos" | "neg" | "warn" | "info" | "accent";

const TONE: Record<Tone, string> = {
  neutral: "text-fg-muted border-border bg-bg-elevated",
  pos: "text-pos border-pos/30 bg-pos/10",
  neg: "text-neg border-neg/30 bg-neg/10",
  warn: "text-warn border-warn/30 bg-warn/10",
  info: "text-info border-info/30 bg-info/10",
  accent: "text-accent border-accent/30 bg-accent/10",
};

export function Pill({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 text-2xs px-1.5 py-0.5 rounded border uppercase tracking-wider", TONE[tone], className)}>{children}</span>;
}

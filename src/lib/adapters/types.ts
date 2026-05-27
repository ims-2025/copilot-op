import type { ClientConfig } from "../clients";

export type Kpi = {
  key: string;
  label: string;
  value: number;
  formatted: string;
  delta?: number;
  unit?: "currency" | "count" | "percent";
  live?: boolean;
};

export type TimeseriesPoint = {
  t: string;
  ggr: number;
  ngr: number;
  turnover: number;
};

export type TopDepositor = {
  id: string;
  alias: string;
  country: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
  lifetimeDeposits: number;
  ggrContribution: number;
  lastSeenMin: number;
  riskFlag?: "elevated" | "high" | null;
};

export type PendingWithdrawal = {
  id: string;
  player: string;
  amount: number;
  method: string;
  ageMin: number;
  kycStatus: "verified" | "pending" | "missing";
  riskScore: number;
  flags: string[];
};

export type AlertItem = {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  area: "payments" | "risk" | "crm" | "compliance" | "ops" | "games";
  title: string;
  detail: string;
  age: string;
  status: "open" | "ack" | "resolved";
  assignee?: string;
};

export type DataSource = {
  id: string;
  name: string;
  type: "casino-platform" | "analytics-db" | "customer-io" | "payment-psp" | "kyc" | "affiliate";
  status: "healthy" | "degraded" | "stale" | "down";
  lastSync: string;
  lagSeconds: number;
  errorRate: number;
  rowsToday: number;
  schemaVersion: string;
};

export type CohortRow = {
  cohort: string;
  ftd: number;
  d1: number;
  d7: number;
  d30: number;
  secondDepRate: number;
  d30Ggr: number;
};

export type VipPlayer = {
  id: string;
  alias: string;
  tier: "Gold" | "Platinum" | "Diamond";
  hostName: string;
  lifetimeNgr: number;
  weekNgr: number;
  lastSession: string;
  nps?: number;
  riskFlag?: string;
};

export type FraudCase = {
  id: string;
  player: string;
  pattern: string;
  severity: "low" | "medium" | "high" | "critical";
  exposure: number;
  ageHours: number;
  status: "new" | "investigating" | "escalated";
};

export type GameRow = {
  id: string;
  title: string;
  provider: string;
  ggr: number;
  rounds: number;
  rtp: number;
  uniquePlayers: number;
  trend: number;
};

export type SupportRow = {
  id: string;
  subject: string;
  channel: "chat" | "email" | "phone";
  priority: "low" | "medium" | "high" | "urgent";
  ageMin: number;
  status: "open" | "waiting" | "resolved";
  csat?: number;
};

export type AffiliateRow = {
  id: string;
  name: string;
  geo: string;
  clicks: number;
  ftds: number;
  ngr: number;
  payout: number;
  earlyRevShare: number;
  status: "active" | "review" | "paused";
};

export type ComplianceItem = {
  id: string;
  player: string;
  type: "KYC" | "SoW" | "RG" | "AML";
  state: "queue" | "in-review" | "approved" | "rejected";
  dueIn: string;
  jurisdiction: string;
};

export interface DataAdapter {
  kind: "demo" | "live";
  getClient(): ClientConfig;
  overviewKpis(): Promise<Kpi[]>;
  revenueSeries(): Promise<TimeseriesPoint[]>;
  topDepositors(limit?: number): Promise<TopDepositor[]>;
  pendingWithdrawals(): Promise<PendingWithdrawal[]>;
  alerts(): Promise<AlertItem[]>;
  dataSources(): Promise<DataSource[]>;
  cohorts(): Promise<CohortRow[]>;
  vipPlayers(): Promise<VipPlayer[]>;
  fraudCases(): Promise<FraudCase[]>;
  topGames(): Promise<GameRow[]>;
  supportQueue(): Promise<SupportRow[]>;
  affiliates(): Promise<AffiliateRow[]>;
  complianceQueue(): Promise<ComplianceItem[]>;
}

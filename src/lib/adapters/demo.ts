import type { ClientConfig } from "../clients";
import { formatMoney, formatNumber, formatPercent } from "../formatters";
import { jitter, pick, pickWeighted, seeded } from "./random";
import type {
  AffiliateRow,
  AlertItem,
  CohortRow,
  ComplianceItem,
  DataAdapter,
  DataSource,
  FraudCase,
  GameRow,
  Kpi,
  PendingWithdrawal,
  SupportRow,
  TimeseriesPoint,
  TopDepositor,
  VipPlayer,
} from "./types";

const FIRST = ["aurelia", "kasimir", "petra", "ren", "lior", "ines", "marek", "vivi", "darius", "noor", "kjell", "anya", "tomas", "fatima", "milan", "saskia", "ivo", "elin", "rio", "luka", "amira", "bjorn", "celia", "denis", "evgenia", "fynn", "greta", "hugo", "imani", "juno", "kyra", "lev", "maia", "niko", "oksana", "pia", "quentin", "rania", "soren", "tilda", "uma", "vlad", "wren", "xio", "yara", "zane"];
const LAST = ["hex", "vex", "nova", "ridge", "moon", "lark", "rune", "haze", "ember", "fox", "wolf", "iron", "snow", "fern", "ash", "ode", "rook"];

function alias(rand: () => number) {
  return `${pick(rand, FIRST)}_${pick(rand, LAST)}${Math.floor(rand() * 90 + 10)}`;
}

const COUNTRIES = ["DE", "FI", "CA", "NZ", "UK", "IE", "NO", "SE", "AT", "CH", "PT", "BR", "MX", "MT", "PE", "CL"];
const METHODS = ["Trustly", "Skrill", "VISA", "Mastercard", "Pay N Play", "Apple Pay", "Bank transfer", "Crypto"];
const TIERS: TopDepositor["tier"][] = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"];

export class DemoAdapter implements DataAdapter {
  readonly kind = "demo" as const;
  private rand: () => number;

  constructor(private client: ClientConfig) {
    this.rand = seeded(`${client.id}::v1`);
  }

  getClient() {
    return this.client;
  }

  async overviewKpis(): Promise<Kpi[]> {
    const r = seeded(`${this.client.id}::kpi`);
    const c = this.client;
    const cur = c.currency;
    const ggr7d = jitter(r, 6200 * c.scale, 0.1);
    const ngr7d = ggr7d * (0.78 + r() * 0.06);
    const turnover7d = ggr7d / Math.max(c.hold, 0.04);
    const hold = c.hold * 100;
    const players7d = Math.round(jitter(r, 45 * c.scale, 0.1));
    const ftds7d = Math.round(jitter(r, 10 * c.scale, 0.2));
    const deposits = jitter(r, 96000 * c.scale, 0.1);
    const withdrawals = jitter(r, 61000 * c.scale, 0.1);
    const bonusGgr = jitter(r, 20.8, 0.15);
    const registered = Math.round(jitter(r, 1419 * c.scale, 0.05));
    const affClicks = Math.round(jitter(r, 3564 * c.scale, 0.08));
    const rounds7d = Math.round(jitter(r, 48610 * c.scale, 0.1));
    const lifeDepositors = Math.round(jitter(r, 244 * c.scale, 0.05));
    const lifeGgr = jitter(r, 205000 * c.scale, 0.08);
    const balances = jitter(r, 7579 * c.scale, 0.1);
    const activeBettors7 = Math.round(jitter(r, 108 * c.scale, 0.08));
    const activeBettors30 = Math.round(jitter(r, 231 * c.scale, 0.08));
    const sign7 = Math.round(jitter(r, 196 * c.scale, 0.1));
    const sign30 = Math.round(jitter(r, 553 * c.scale, 0.1));
    const vips = Math.max(2, Math.round(jitter(r, 8 * c.scale, 0.2)));
    const lifeRounds = Math.round(jitter(r, 321636 * c.scale, 0.05));
    const lifeNgr = jitter(r, 171795 * c.scale, 0.06);
    const lifeBonus = jitter(r, 34003 * c.scale, 0.08);

    const g = c.growth;
    const dPos = (base: number) => base + (r() - 0.5) * 1.5;
    const dNeg = (base: number) => -Math.abs(base) - r() * 2;

    return [
      { key: "ggr_7d", label: "GGR 7D", value: ggr7d, formatted: formatMoney(ggr7d, cur), delta: g * 100, unit: "currency", live: true },
      { key: "ngr_7d", label: "NGR 7D", value: ngr7d, formatted: formatMoney(ngr7d, cur), delta: g * 100 - 2.5, unit: "currency", live: true },
      { key: "turnover_7d", label: "Turnover 7D", value: turnover7d, formatted: formatMoney(turnover7d, cur), delta: dNeg(10), unit: "currency", live: true },
      { key: "hold_7d", label: "Hold rate 7D", value: hold, formatted: formatPercent(hold, 1), delta: dPos(0.7), unit: "percent", live: true },
      { key: "active_7d", label: "Active players 7D", value: players7d, formatted: formatNumber(players7d), delta: dNeg(8), unit: "count", live: true },
      { key: "ftds_7d", label: "FTDs 7D", value: ftds7d, formatted: formatNumber(ftds7d), delta: dNeg(22), unit: "count", live: true },
      { key: "deposits_bo", label: "Deposits (BO)", value: deposits, formatted: formatMoney(deposits, cur), delta: dNeg(12), unit: "currency", live: true },
      { key: "wd_approved", label: "Withdrawals approved", value: withdrawals, formatted: formatMoney(withdrawals, cur), delta: dNeg(11), unit: "currency", live: true },
      { key: "bonus_ratio", label: "Bonus cost / GGR 7D", value: bonusGgr, formatted: formatPercent(bonusGgr, 1), delta: dPos(-3.4), unit: "percent", live: true },
      { key: "registered", label: "Registered users", value: registered, formatted: formatNumber(registered), delta: 0, unit: "count", live: true },
      { key: "aff_clicks_mtd", label: "Affiliate clicks MTD", value: affClicks, formatted: formatNumber(affClicks), delta: dPos(2), unit: "count", live: true },
      { key: "rounds_7d", label: "Rounds 7D", value: rounds7d, formatted: formatNumber(rounds7d, { compact: false }), delta: dPos(1.4), unit: "count", live: true },
      { key: "life_depositors", label: "Lifetime depositors", value: lifeDepositors, formatted: formatNumber(lifeDepositors), delta: 0, unit: "count", live: true },
      { key: "life_ggr", label: "Lifetime GGR", value: lifeGgr, formatted: formatMoney(lifeGgr, cur), delta: 0, unit: "currency", live: true },
      { key: "balances", label: "Player balances", value: balances, formatted: formatMoney(balances, cur), delta: 0, unit: "currency", live: true },
      { key: "active_bettors_7d", label: "Active bettors 7D", value: activeBettors7, formatted: formatNumber(activeBettors7), delta: 0, unit: "count", live: true },
      { key: "active_bettors_30d", label: "Active bettors 30D", value: activeBettors30, formatted: formatNumber(activeBettors30), delta: 0, unit: "count", live: true },
      { key: "signups_7d", label: "New signups 7D", value: sign7, formatted: formatNumber(sign7), delta: 0, unit: "count", live: true },
      { key: "signups_30d", label: "New signups 30D", value: sign30, formatted: formatNumber(sign30), delta: 0, unit: "count", live: true },
      { key: "vips", label: "VIPs (priority)", value: vips, formatted: formatNumber(vips), delta: 0, unit: "count", live: true },
      { key: "life_rounds", label: "Lifetime rounds", value: lifeRounds, formatted: formatNumber(lifeRounds), delta: 0, unit: "count", live: true },
      { key: "life_ngr", label: "Lifetime NGR", value: lifeNgr, formatted: formatMoney(lifeNgr, cur), delta: 0, unit: "currency", live: true },
      { key: "life_bonus", label: "Lifetime bonus paid", value: lifeBonus, formatted: formatMoney(lifeBonus, cur), delta: 0, unit: "currency", live: true },
    ];
  }

  async revenueSeries(): Promise<TimeseriesPoint[]> {
    const r = seeded(`${this.client.id}::series`);
    const c = this.client;
    const out: TimeseriesPoint[] = [];
    const days = 14;
    const now = new Date();
    let baseGgr = 850 * c.scale;
    let baseTurn = baseGgr / Math.max(c.hold, 0.05);
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.18 : 1.0;
      const ggr = jitter(r, baseGgr * weekend, 0.18);
      const ngr = ggr * (0.78 + r() * 0.06);
      const turnover = jitter(r, baseTurn * weekend, 0.12);
      out.push({
        t: d.toISOString().slice(5, 10),
        ggr: Math.round(ggr),
        ngr: Math.round(ngr),
        turnover: Math.round(turnover),
      });
      baseGgr *= 1 + (r() - 0.48) * 0.04;
    }
    return out;
  }

  async topDepositors(limit = 10): Promise<TopDepositor[]> {
    const r = seeded(`${this.client.id}::depositors`);
    const out: TopDepositor[] = [];
    for (let i = 0; i < limit; i++) {
      const tier = TIERS[Math.min(4, 4 - Math.floor(r() * 5))];
      const lifetime = jitter(r, (limit - i) * 4200 * this.client.scale, 0.2);
      out.push({
        id: `D${1000 + i}`,
        alias: alias(r),
        country: pick(r, COUNTRIES),
        tier,
        lifetimeDeposits: Math.round(lifetime),
        ggrContribution: Math.round(lifetime * (0.16 + r() * 0.12)),
        lastSeenMin: Math.floor(r() * 480),
        riskFlag: r() > 0.85 ? (r() > 0.6 ? "high" : "elevated") : null,
      });
    }
    return out.sort((a, b) => b.lifetimeDeposits - a.lifetimeDeposits);
  }

  async pendingWithdrawals(): Promise<PendingWithdrawal[]> {
    const r = seeded(`${this.client.id}::withdrawals`);
    const n = 8 + Math.floor(r() * 6);
    const out: PendingWithdrawal[] = [];
    const flagPool = ["Velocity", "New device", "VPN", "Mismatch IP/geo", "Bonus abuse signal", "SoW required", "Chargeback history"];
    for (let i = 0; i < n; i++) {
      const amt = Math.round(jitter(r, 800 * (1 + r() * 6), 0.2));
      const fcount = r() > 0.6 ? 1 + Math.floor(r() * 2) : 0;
      const flags: string[] = [];
      for (let f = 0; f < fcount; f++) flags.push(pick(r, flagPool));
      out.push({
        id: `W${2000 + i}`,
        player: alias(r),
        amount: amt,
        method: pick(r, METHODS),
        ageMin: Math.floor(r() * 720),
        kycStatus: pickWeighted(r, [
          { value: "verified", weight: 7 },
          { value: "pending", weight: 2 },
          { value: "missing", weight: 1 },
        ]),
        riskScore: Math.floor(r() * 100),
        flags: Array.from(new Set(flags)),
      });
    }
    return out.sort((a, b) => b.ageMin - a.ageMin);
  }

  async alerts(): Promise<AlertItem[]> {
    const r = seeded(`${this.client.id}::alerts`);
    const c = this.client;
    const items: AlertItem[] = [
      {
        id: "A1",
        severity: "critical",
        area: "payments",
        title: `${c.currency} withdrawal SLA breached`,
        detail: "3 withdrawals queued > 4h. PSP latency spike on Trustly EU.",
        age: "12m",
        status: "open",
        assignee: "Payments rota",
      },
      {
        id: "A2",
        severity: "high",
        area: "risk",
        title: "Bonus abuse cluster",
        detail: "8 accounts share device fingerprint + payout pattern. Exposure ~€4.2k.",
        age: "38m",
        status: "open",
      },
      {
        id: "A3",
        severity: "high",
        area: "ops",
        title: "Hold rate drift on slots",
        detail: "Hold dropped to 3.1% vs 30d baseline 4.2% (top 50 slots).",
        age: "1h",
        status: "ack",
        assignee: "BI on-call",
      },
      {
        id: "A4",
        severity: "medium",
        area: "compliance",
        title: "KYC queue building",
        detail: "27 documents pending > 12h. SLA = 24h.",
        age: "2h",
        status: "open",
      },
      {
        id: "A5",
        severity: "medium",
        area: "crm",
        title: "Customer.io send failure",
        detail: "Winback campaign 'wb_v3' bounce rate 18% — paused automatically.",
        age: "4h",
        status: "ack",
        assignee: "CRM",
      },
      {
        id: "A6",
        severity: "low",
        area: "games",
        title: "Top game RTP anomaly",
        detail: "Sweet Bonanza RTP 7d = 94.1% (expected 96.4%). Low confidence; small sample.",
        age: "6h",
        status: "open",
      },
    ];
    return c.riskProfile === "high" ? items : items.slice(0, 5);
  }

  async dataSources(): Promise<DataSource[]> {
    const r = seeded(`${this.client.id}::ds`);
    const now = new Date();
    const ago = (m: number) => new Date(now.getTime() - m * 60000).toISOString();
    return [
      {
        id: "casino-core",
        name: "Casino platform (core txn stream)",
        type: "casino-platform",
        status: "healthy",
        lastSync: ago(1),
        lagSeconds: 18,
        errorRate: 0.0003,
        rowsToday: Math.round(jitter(r, 540000 * this.client.scale, 0.1)),
        schemaVersion: "v4.7.2",
      },
      {
        id: "analytics-db",
        name: "Analytics warehouse (Snowflake)",
        type: "analytics-db",
        status: "healthy",
        lastSync: ago(6),
        lagSeconds: 360,
        errorRate: 0,
        rowsToday: Math.round(jitter(r, 1_240_000 * this.client.scale, 0.05)),
        schemaVersion: "dbt 1.7 / models v22",
      },
      {
        id: "customer-io",
        name: "customer.io",
        type: "customer-io",
        status: this.client.riskProfile === "high" ? "degraded" : "healthy",
        lastSync: ago(2),
        lagSeconds: 90,
        errorRate: this.client.riskProfile === "high" ? 0.018 : 0.0008,
        rowsToday: Math.round(jitter(r, 86000 * this.client.scale, 0.1)),
        schemaVersion: "API 2024-09",
      },
      {
        id: "psp-trustly",
        name: "PSP — Trustly",
        type: "payment-psp",
        status: "degraded",
        lastSync: ago(0.5),
        lagSeconds: 12,
        errorRate: 0.041,
        rowsToday: Math.round(jitter(r, 9800 * this.client.scale, 0.1)),
        schemaVersion: "v2",
      },
      {
        id: "kyc-veriff",
        name: "KYC — Veriff",
        type: "kyc",
        status: "healthy",
        lastSync: ago(3),
        lagSeconds: 180,
        errorRate: 0.002,
        rowsToday: Math.round(jitter(r, 420 * this.client.scale, 0.2)),
        schemaVersion: "v1.4",
      },
      {
        id: "affiliate-net",
        name: "Affiliate network feed",
        type: "affiliate",
        status: "stale",
        lastSync: ago(72),
        lagSeconds: 72 * 60,
        errorRate: 0,
        rowsToday: 0,
        schemaVersion: "v1",
      },
    ];
  }

  async cohorts(): Promise<CohortRow[]> {
    const r = seeded(`${this.client.id}::cohort`);
    const out: CohortRow[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      const ftd = Math.round(jitter(r, 180 * this.client.scale, 0.15));
      const d1 = 0.62 + (r() - 0.5) * 0.06;
      const d7 = d1 - 0.12 - r() * 0.04;
      const d30 = d7 - 0.10 - r() * 0.04;
      const second = 0.34 + (r() - 0.5) * 0.08;
      const d30Ggr = jitter(r, 240 * this.client.scale, 0.2);
      out.push({
        cohort: label,
        ftd,
        d1: Math.max(0, d1),
        d7: Math.max(0, d7),
        d30: Math.max(0, d30),
        secondDepRate: Math.max(0, second),
        d30Ggr: Math.round(d30Ggr),
      });
    }
    return out;
  }

  async vipPlayers(): Promise<VipPlayer[]> {
    const r = seeded(`${this.client.id}::vip`);
    const hosts = ["Sara", "Mikko", "Lea", "Diego"];
    const tiers: VipPlayer["tier"][] = ["Gold", "Platinum", "Diamond"];
    const out: VipPlayer[] = [];
    const n = 10;
    for (let i = 0; i < n; i++) {
      const tier = tiers[Math.min(2, Math.floor(r() * 3))];
      const life = jitter(r, (n - i) * 9800 * this.client.scale, 0.2);
      out.push({
        id: `V${3000 + i}`,
        alias: alias(r),
        tier,
        hostName: pick(r, hosts),
        lifetimeNgr: Math.round(life),
        weekNgr: Math.round(life * (0.01 + r() * 0.04)),
        lastSession: r() > 0.3 ? `${Math.floor(r() * 23 + 1)}h ago` : `${Math.floor(r() * 6 + 1)}d ago`,
        nps: r() > 0.5 ? Math.floor(r() * 5 + 5) : undefined,
        riskFlag: r() > 0.8 ? "Velocity ↑" : undefined,
      });
    }
    return out.sort((a, b) => b.lifetimeNgr - a.lifetimeNgr);
  }

  async fraudCases(): Promise<FraudCase[]> {
    const r = seeded(`${this.client.id}::fraud`);
    const patterns = [
      "Multi-account / shared device",
      "Bonus abuse cluster",
      "Chargeback velocity",
      "Stolen card pattern",
      "Geo mismatch (VPN)",
      "Match-fixing signal",
      "Identity spoof",
    ];
    const sev: FraudCase["severity"][] = ["low", "medium", "high", "critical"];
    const status: FraudCase["status"][] = ["new", "investigating", "escalated"];
    const n = 8;
    const out: FraudCase[] = [];
    for (let i = 0; i < n; i++) {
      out.push({
        id: `F${4000 + i}`,
        player: alias(r),
        pattern: pick(r, patterns),
        severity: pick(r, sev),
        exposure: Math.round(jitter(r, 600 * (1 + r() * 8), 0.2)),
        ageHours: Math.floor(r() * 96),
        status: pick(r, status),
      });
    }
    return out;
  }

  async topGames(): Promise<GameRow[]> {
    const r = seeded(`${this.client.id}::games`);
    const titles = this.client.vertical === "sports"
      ? ["Football — Premier League", "Tennis — ATP", "NBA", "MMA — UFC", "Esports — CS2", "Horse racing — UK", "F1", "NHL"]
      : ["Sweet Bonanza", "Gates of Olympus", "Big Bass Bonanza", "Sugar Rush", "Fire Joker", "Reactoonz", "Money Train 4", "Crazy Time", "Lightning Roulette", "Book of Dead"];
    const providers = ["Pragmatic", "Evolution", "Play'n GO", "Relax", "Hacksaw", "NoLimit"];
    const out: GameRow[] = [];
    for (let i = 0; i < titles.length; i++) {
      const ggr = Math.round(jitter(r, (titles.length - i) * 720 * this.client.scale, 0.2));
      out.push({
        id: `G${5000 + i}`,
        title: titles[i],
        provider: pick(r, providers),
        ggr,
        rounds: Math.round(ggr * jitter(r, 14, 0.4)),
        rtp: 94 + r() * 4,
        uniquePlayers: Math.round(jitter(r, 60 + i * 5, 0.3)),
        trend: (r() - 0.5) * 30,
      });
    }
    return out;
  }

  async supportQueue(): Promise<SupportRow[]> {
    const r = seeded(`${this.client.id}::support`);
    const subjects = [
      "Withdrawal still pending",
      "Self-exclusion request",
      "Bonus not credited",
      "Login can't pass 2FA",
      "Account verification stuck",
      "Game disconnect mid-round",
      "Deposit declined",
      "Limit increase request",
    ];
    const out: SupportRow[] = [];
    const n = 10;
    const channels: SupportRow["channel"][] = ["chat", "email", "phone"];
    const status: SupportRow["status"][] = ["open", "waiting", "resolved"];
    const prio: SupportRow["priority"][] = ["low", "medium", "high", "urgent"];
    for (let i = 0; i < n; i++) {
      out.push({
        id: `S${6000 + i}`,
        subject: pick(r, subjects),
        channel: pick(r, channels),
        priority: pickWeighted(r, [
          { value: "low", weight: 4 },
          { value: "medium", weight: 4 },
          { value: "high", weight: 2 },
          { value: "urgent", weight: 1 },
        ]) as SupportRow["priority"],
        ageMin: Math.floor(r() * 240),
        status: pickWeighted(r, [
          { value: "open", weight: 5 },
          { value: "waiting", weight: 3 },
          { value: "resolved", weight: 2 },
        ]) as SupportRow["status"],
        csat: r() > 0.4 ? Math.floor(r() * 3 + 3) : undefined,
      });
    }
    return out;
  }

  async affiliates(): Promise<AffiliateRow[]> {
    const r = seeded(`${this.client.id}::aff`);
    const names = ["AskGamblers", "CasinoMeister", "TG.Casino", "BettingTop10", "OddsHQ", "SlotsLab", "AffPilot", "ChiefBets"];
    const out: AffiliateRow[] = [];
    for (let i = 0; i < names.length; i++) {
      const clicks = Math.round(jitter(r, 320 * this.client.scale * (names.length - i), 0.2));
      const ftds = Math.round(clicks * (0.02 + r() * 0.05));
      const ngr = Math.round(ftds * jitter(r, 220, 0.3));
      out.push({
        id: `AF${7000 + i}`,
        name: names[i],
        geo: pick(r, this.client.geos),
        clicks,
        ftds,
        ngr,
        payout: Math.round(ngr * (0.25 + r() * 0.2)),
        earlyRevShare: 0.25 + r() * 0.2,
        status: pickWeighted(r, [
          { value: "active", weight: 7 },
          { value: "review", weight: 2 },
          { value: "paused", weight: 1 },
        ]) as AffiliateRow["status"],
      });
    }
    return out;
  }

  async complianceQueue(): Promise<ComplianceItem[]> {
    const r = seeded(`${this.client.id}::comp`);
    const out: ComplianceItem[] = [];
    const types: ComplianceItem["type"][] = ["KYC", "SoW", "RG", "AML"];
    const states: ComplianceItem["state"][] = ["queue", "in-review", "approved", "rejected"];
    const n = 12;
    for (let i = 0; i < n; i++) {
      out.push({
        id: `C${8000 + i}`,
        player: alias(r),
        type: pick(r, types),
        state: pickWeighted(r, [
          { value: "queue", weight: 4 },
          { value: "in-review", weight: 3 },
          { value: "approved", weight: 2 },
          { value: "rejected", weight: 1 },
        ]) as ComplianceItem["state"],
        dueIn: r() > 0.3 ? `${Math.floor(r() * 22 + 2)}h` : `${Math.floor(r() * 4 + 1)}d`,
        jurisdiction: pick(r, this.client.geos.filter((g) => g !== "Global")),
      });
    }
    return out;
  }
}

export function adapterFor(client: ClientConfig): DataAdapter {
  return new DemoAdapter(client);
}

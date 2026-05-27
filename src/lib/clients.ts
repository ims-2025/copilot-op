export type ClientConfig = {
  id: string;
  name: string;
  shortName: string;
  initial: string;
  accent: string;
  currency: "EUR" | "USD" | "GBP" | "SEK";
  brands: string[];
  geos: string[];
  segments: string[];
  channels: string[];
  vertical: "casino" | "sports" | "hybrid";
  scale: number;
  hold: number;
  growth: number;
  riskProfile: "low" | "medium" | "high";
};

export const CLIENTS: ClientConfig[] = [
  {
    id: "spin-io",
    name: "Spin.io",
    shortName: "Spin",
    initial: "S",
    accent: "#9ae67b",
    currency: "EUR",
    brands: ["spin.io", "spin.io/uk"],
    geos: ["Global", "DE", "FI", "CA", "NZ"],
    segments: ["All", "VIP", "High roller", "Casual", "At-risk"],
    channels: ["Casino", "Live casino", "Crash", "Tables"],
    vertical: "casino",
    scale: 1.0,
    hold: 0.123,
    growth: -0.032,
    riskProfile: "medium",
  },
  {
    id: "northstar",
    name: "NorthStar Sportsbook",
    shortName: "NorthStar",
    initial: "N",
    accent: "#60a5fa",
    currency: "GBP",
    brands: ["northstar.bet", "ns-fast"],
    geos: ["UK", "IE", "MT"],
    segments: ["All", "VIP", "Cash bettors", "Acca players", "At-risk"],
    channels: ["Sportsbook", "In-play", "Esports", "Virtuals"],
    vertical: "sports",
    scale: 1.8,
    hold: 0.087,
    growth: 0.064,
    riskProfile: "low",
  },
  {
    id: "lumen",
    name: "Lumen Gaming",
    shortName: "Lumen",
    initial: "L",
    accent: "#f0abfc",
    currency: "USD",
    brands: ["lumen.gg", "lumen-vip"],
    geos: ["LATAM", "BR", "MX", "PE"],
    segments: ["All", "VIP", "Recreational", "Bonus seekers"],
    channels: ["Casino", "Sportsbook", "Live", "Slots"],
    vertical: "hybrid",
    scale: 0.6,
    hold: 0.094,
    growth: 0.118,
    riskProfile: "high",
  },
];

export function getClient(id: string | null | undefined): ClientConfig {
  return CLIENTS.find((c) => c.id === id) ?? CLIENTS[0];
}

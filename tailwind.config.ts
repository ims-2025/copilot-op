import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0b",
          raised: "#111114",
          elevated: "#16161a",
          hover: "#1c1c22",
        },
        border: {
          DEFAULT: "#26262d",
          subtle: "#1c1c22",
          strong: "#3a3a44",
        },
        fg: {
          DEFAULT: "#e8e8ea",
          muted: "#9b9ba3",
          subtle: "#6b6b75",
        },
        accent: {
          DEFAULT: "#9ae67b",
          dim: "#6db04f",
        },
        pos: "#4ade80",
        neg: "#f87171",
        warn: "#fbbf24",
        info: "#60a5fa",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
    },
  },
  plugins: [],
};

export default config;

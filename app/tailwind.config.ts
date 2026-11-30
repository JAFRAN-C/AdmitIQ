import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ground: "#F3F1EC",
        ink: "#0B0F1A",
        accent: {
          DEFAULT: "#2F5BFF",
          hover: "#2246CC",
          light: "#EBF0FF",
        },
        pattern: {
          slow: "#F2A900",
          switched: "#2F5BFF",
          danger: "#E5322D",
          dangerText: "#C8261F",
          skipped: "#A0A5B5",
          mastered: "#D9DCE3",
        },
        surface: {
          card: "#FFFFFF",
          border: "#E2E0D8",
          muted: "#EAE7DF",
        },
      },
      fontFamily: {
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        bangla: ["var(--font-noto-bengali)", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
      screens: {
        xs: "360px",
      },
    },
  },
  plugins: [],
};

export default config;

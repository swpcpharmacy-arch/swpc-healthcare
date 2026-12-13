import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-body)",
          "var(--font-display)",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        display: [
          "var(--font-display)",
          "var(--font-body)",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        primary: {
          DEFAULT: "#0F766E", // Deep Clinical Teal
          hover: "#115E59",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#15803D", // Pharmacy Green
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#0284C7", // Clinical Sky
          foreground: "#FFFFFF",
        },
        canvas: "#F7FAF9", // Crisp Porcelain Clinical Canvas
        background: "#F7FAF9",
        health: {
          green: "#16A34A",
          teal: "#0F766E",
          blue: "#0369A1",
        },
      },
      boxShadow: {
        subtle: "0 1px 2px rgba(15, 23, 42, 0.04), 0 2px 6px rgba(15, 23, 42, 0.03)",
        card: "0 1px 2px rgba(15, 23, 42, 0.05), 0 8px 24px -8px rgba(15, 23, 42, 0.08)",
        elevated: "0 4px 12px rgba(15, 23, 42, 0.06), 0 20px 44px -16px rgba(15, 23, 42, 0.14)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
};
export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        optimal: { DEFAULT: "#0d9488", muted: "#ccfbf1" },
        normal: { DEFAULT: "#2563eb", muted: "#dbeafe" },
        oor: { DEFAULT: "#dc2626", muted: "#fee2e2" },
      },
    },
  },
  plugins: [],
};

export default config;

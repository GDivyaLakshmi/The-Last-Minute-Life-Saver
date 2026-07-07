import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark mode tailored palette with premium gradient support
        background: "#09090b", // zinc-950
        foreground: "#fafafa", // zinc-50
        card: {
          DEFAULT: "#18181b", // zinc-900
          foreground: "#fafafa",
        },
        popover: {
          DEFAULT: "#09090b",
          foreground: "#fafafa",
        },
        primary: {
          DEFAULT: "#6366f1", // sleek indigo
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#27272a", // zinc-800
          foreground: "#fafafa",
        },
        muted: {
          DEFAULT: "#71717a", // zinc-500
          foreground: "#a1a1aa",
        },
        accent: {
          DEFAULT: "#f59e0b", // Warm amber for urgency highlights
          foreground: "#09090b",
        },
        destructive: {
          DEFAULT: "#ef4444", // red-500
          foreground: "#ffffff",
        },
        border: "#27272a", // zinc-800
        input: "#27272a",
        ring: "#6366f1",
      },
      borderRadius: {
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "calc(0.5rem - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;

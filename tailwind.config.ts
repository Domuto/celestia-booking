import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Core palette — Celestia editorial dark with warm bronze highlights
        night: "#090604",
        espresso: "#130d08",
        walnut: "#22160c",
        champagne: "#caa062",
        cream: "#efe4d2",
        smoke: "#9b8b74",
        // Booking category colors
        diamond: "#63c5f7",
        prestige: "#84cd6e",
        gold: "#e9b64d",
        sold: "#e88a8a",
      },
      fontFamily: {
        display: ["Cormorant Garamond", "Georgia", "serif"],
        body: ["Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(216, 180, 113, 0.25)",
        panel: "0 -8px 40px rgba(0,0,0,0.6)",
      },
      keyframes: {
        rise: {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        rise: "rise 0.35s cubic-bezier(0.22,1,0.36,1)",
        fadeIn: "fadeIn 0.3s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;

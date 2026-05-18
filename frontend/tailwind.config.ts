import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mint: "#14b8a6",
        coral: "#f97316"
      }
    }
  },
  plugins: []
} satisfies Config;


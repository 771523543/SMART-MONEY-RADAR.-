import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        panel: "#172033",
        line: "#263248",
        mint: "#34d399"
      }
    }
  },
  plugins: []
};

export default config;

import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#eefbf5", 100: "#d6f5e6", 500: "#0f9d6b", 600: "#0b7f56", 700: "#0a6646", 900: "#073d2b" },
        ink: { 900: "#10201a", 700: "#33443d", 500: "#62736c", 300: "#b8c4be", 100: "#eef2f0" },
        accent: { 500: "#d9482b", 100: "#fde8e3" },
        dye: { 950: "#0D1530", 900: "#121C38", 800: "#18264A", 700: "#1E2F5C", 600: "#2A3F78", 100: "#E6EBF7" },
        madder: { 500: "#C8372D", 100: "#FBE5E2" },
        turmeric: { 500: "#E7A117", 100: "#FCF1D6" },
      },
      fontFamily: { sans: ["Inter Variable", "Noto Sans Bengali", "system-ui", "sans-serif"], display: ["Bricolage Grotesque Variable", "Inter Variable", "Noto Sans Bengali", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;

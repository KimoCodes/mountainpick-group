import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#152D3C", 900: "#0F2230", 700: "#1E3A4D" },
        forest: { DEFAULT: "#315B49" },
        gold: { DEFAULT: "#D0B783", 600: "#7A6535" },
        ivory: { DEFAULT: "#F1EFE9", 200: "#E6E2D8" },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Avenir Next", "Avenir", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      maxWidth: { page: "76rem" },
    },
  },
  plugins: [],
};
export default config;

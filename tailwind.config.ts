import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0B2A7B", 900: "#0B2A7B", 700: "#1F7BF2" },
        forest: { DEFAULT: "#1F7BF2" },
        gold: { DEFAULT: "#6FAEFF", 600: "#1F7BF2" },
        ivory: { DEFAULT: "#F1F5FD", 200: "#E8F1FE" },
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

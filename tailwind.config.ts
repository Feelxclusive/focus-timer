import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark board theme with a volt accent — readable in dim pub light.
        surface: {
          950: "#0a0c10",
          900: "#10131a",
          800: "#181c26",
          700: "#232937",
          600: "#2f3748",
        },
        accent: {
          DEFAULT: "#c3f53c",
          dim: "#8fb52c",
        },
        danger: "#ff4d5e",
        gold: "#ffc857",
      },
      fontFamily: {
        display: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

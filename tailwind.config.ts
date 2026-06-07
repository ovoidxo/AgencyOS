import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#090a0c",
          900: "#101216",
          800: "#181b20",
          700: "#242832"
        },
        paper: {
          50: "#f8f7f4",
          100: "#efede7"
        },
        mint: {
          300: "#8de7c6",
          500: "#18b888"
        },
        coral: {
          400: "#f3745f",
          500: "#e7563e"
        },
        iris: {
          400: "#8b82ff",
          500: "#6c63ff"
        }
      },
      boxShadow: {
        panel: "0 18px 60px rgba(5, 8, 13, 0.12)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

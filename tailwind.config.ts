import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#e11d6b",
          dark: "#b01456",
        },
      },
    },
  },
  plugins: [],
};

export default config;

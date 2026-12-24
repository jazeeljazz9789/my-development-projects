import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8F9FA",
        surface: {
          DEFAULT: "#FFFFFF",
          secondary: "#F1F4F9",
          elevated: "#FFFFFF",
          border: "#E7EAF0",
        },
        brand: {
          DEFAULT: "#2B323D", // Premium Mineral Ash primary accent
          hover: "#1E242C",
          soft: "#ECEFF3", // Soft Cool Ash
          dark: "#1A1F26",
          glow: "rgba(43, 50, 61, 0.12)",
        },
        success: {
          DEFAULT: "#16A36A",
          soft: "#E8F8F0",
        },
        text: {
          primary: "#17191C",
          secondary: "#68717D",
          muted: "#9AA4B2",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        "sm": "0 1px 3px rgba(0, 0, 0, 0.05)",
        "card": "0 4px 20px -2px rgba(17, 24, 39, 0.05)",
        "card-hover": "0 12px 30px -4px rgba(43, 50, 61, 0.12)",
        "elevated": "0 20px 40px -8px rgba(0, 0, 0, 0.08)",
        "brand": "0 8px 24px -4px rgba(43, 50, 61, 0.25)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
export default config;

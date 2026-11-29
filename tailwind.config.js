/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design System from Prompt
        farmGreen: "#237A3B",        // Primary: Forest Green
        farmGreenHover: "#1B5E2E",
        farmGreenLight: "#EAF4ED",
        farmOrange: "#F5A623",       // Secondary: Fresh Orange
        farmOrangeHover: "#DE9015",
        farmOrangeLight: "#FEF6E9",
        farmTeal: "#087F75",         // Accent: Teal
        farmTealLight: "#E6F5F4",
        farmBg: "#F8FAF5",           // Background: Warm Off-white
        farmText: "#202820",         // Text: Dark Charcoal
        farmMuted: "#687768",
        farmBorder: "#E2E8DE",
        farmCard: "#FFFFFF",
      },
      fontFamily: {
        poppins: ["Poppins", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      boxShadow: {
        soft: "0 2px 10px rgba(32, 40, 32, 0.04)",
        card: "0 1px 3px rgba(32, 40, 32, 0.05), 0 6px 16px rgba(32, 40, 32, 0.02)",
        float: "0 8px 24px -4px rgba(32, 40, 32, 0.08)",
        modal: "0 20px 40px -10px rgba(32, 40, 32, 0.16)",
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
};

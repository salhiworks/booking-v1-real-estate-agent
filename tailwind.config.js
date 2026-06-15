/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', "ui-serif", "Georgia", "serif"],
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          50: "#f6f7f9",
          100: "#eceff3",
          200: "#d5dce4",
          300: "#aab6c4",
          400: "#7a899c",
          500: "#556678",
          600: "#3f4e5f",
          700: "#2e3a48",
          800: "#1f2935",
          900: "#131a23",
          950: "#0a1018",
        },
        sand: {
          50: "#fbf8f3",
          100: "#f4ede0",
          200: "#e8d9bf",
          300: "#d8be93",
          400: "#c8a06a",
          500: "#b8854c",
          600: "#9c6b3c",
          700: "#7c5230",
          800: "#5e3e26",
          900: "#3f2a1a",
        },
        navy: {
          50: "#f1f5fb",
          100: "#dfe8f4",
          200: "#bccde8",
          300: "#8fa9d4",
          400: "#5d80ba",
          500: "#3c61a0",
          600: "#2d4a82",
          700: "#243c69",
          800: "#1a2c4f",
          900: "#111e37",
          950: "#0a1426",
        },
        emerald2: {
          500: "#1f7a5e",
          600: "#175e48",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -8px rgba(15,23,42,0.12)",
        elevated:
          "0 1px 2px rgba(15,23,42,0.05), 0 20px 50px -20px rgba(15,23,42,0.25)",
        card: "0 1px 0 rgba(15,23,42,0.04), 0 10px 30px -12px rgba(15,23,42,0.18)",
        ring: "0 0 0 1px rgba(15,23,42,0.06)",
      },
      backgroundImage: {
        "hero-grain":
          "radial-gradient(1200px 600px at 10% -10%, rgba(216,190,147,0.18), transparent 60%), radial-gradient(800px 500px at 95% 10%, rgba(45,74,130,0.18), transparent 60%)",
        "stone-grad":
          "linear-gradient(180deg, #fbf8f3 0%, #f6f1e6 100%)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out both",
        "fade-up": "fadeUp 0.6s ease-out both",
        shimmer: "shimmer 2.4s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
      },
    },
  },
  plugins: [],
};

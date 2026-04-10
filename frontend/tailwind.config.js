/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        primary: {
          50:  "#f0f4ff",
          100: "#e0eaff",
          200: "#c7d9ff",
          300: "#a3beff",
          400: "#7a98ff",
          500: "#5b72f0",
          600: "#4557e3",
          700: "#3544c8",
          800: "#2c39a1",
          900: "#283480",
        },
        surface: {
          0:  "#ffffff",
          50: "#f8f8fb",
          100:"#f0f0f6",
          200:"#e3e3ef",
          800:"#1a1a2e",
          850:"#141428",
          900:"#0d0d1a",
          950:"#08080f",
        },
        accent: {
          violet: "#7c3aed",
          indigo: "#4338ca",
          cyan:   "#06b6d4",
          green:  "#10b981",
          red:    "#ef4444",
          amber:  "#f59e0b",
        },
        // Earthquake risk severity palette
        risk: {
          high:   { DEFAULT: "#dc2626", light: "#fef2f2", dark: "#450a0a" },
          medium: { DEFAULT: "#d97706", light: "#fffbeb", dark: "#451a03" },
          safe:   { DEFAULT: "#059669", light: "#ecfdf5", dark: "#022c22" },
        },
        // Dark emergency-room surface
        er: {
          900: "#0a0f1e",
          850: "#0f1629",
          800: "#151e35",
          700: "#1d2a47",
          600: "#26375c",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "hero-light": "linear-gradient(135deg, #f0f4ff 0%, #e8eeff 50%, #f5f0ff 100%)",
        "hero-dark":  "linear-gradient(135deg, #0d0d1a 0%, #141428 50%, #0f0a1e 100%)",
        "er-bg":      "linear-gradient(160deg, #0a0f1e 0%, #0f1629 60%, #0a0e1c 100%)",
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-in-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow":  "spin 2s linear infinite",
        shimmer:      "shimmer 1.5s infinite",
        "seismic":    "seismic 0.6s ease-in-out",
        "alert-pulse":"alertPulse 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:     { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp:    { "0%": { opacity: 0, transform: "translateY(16px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        shimmer:    { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        seismic:    { "0%,100%": { transform: "translateX(0)" }, "20%": { transform: "translateX(-4px)" }, "40%": { transform: "translateX(4px)" }, "60%": { transform: "translateX(-2px)" }, "80%": { transform: "translateX(2px)" } },
        alertPulse: { "0%,100%": { boxShadow: "0 0 0 0 rgba(220,38,38,0.4)" }, "50%": { boxShadow: "0 0 0 8px rgba(220,38,38,0)" } },
      },
      boxShadow: {
        glass:  "0 4px 30px rgba(0,0,0,0.08)",
        "glass-dark": "0 4px 30px rgba(0,0,0,0.4)",
        glow:   "0 0 20px rgba(91,114,240,0.35)",
        "glow-sm":"0 0 10px rgba(91,114,240,0.25)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};

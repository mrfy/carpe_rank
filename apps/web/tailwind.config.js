/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // TaskRabbit-inspired teal primary
        primary: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6", // Main teal
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
        },
        // Angi-inspired coral accent
        accent: {
          50: "#fff1f2",
          100: "#ffe4e6",
          200: "#fecdd3",
          300: "#fda4af",
          400: "#fb7185",
          500: "#f43f5e", // Coral accent
          600: "#e11d48",
          700: "#be123c",
          800: "#9f1239",
          900: "#881337",
        },
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        carpenters: {
          primary: "#14b8a6", // Teal
          secondary: "#0f766e", // Dark teal
          accent: "#f43f5e", // Coral
          neutral: "#2a323c", // Dark gray
          "base-100": "#F2F4F7", // Light gray background
          "base-200": "#E5E7EB", // Slightly darker gray for cards/sections
          "base-300": "#D1D5DB", // Even darker gray for borders
          "base-content": "#1F2937", // Dark text for readability on light background
          info: "#3abff8",
          success: "#36d399",
          warning: "#fbbd23",
          error: "#f87272",
        },
      },
    ],
  },
};

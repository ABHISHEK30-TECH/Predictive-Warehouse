/** @type {import('tailwindcss').Config} */

// CHANGED: one green scale, used for every old blue and teal name
const green = {
  50: "#EAF2EC",
  100: "#D5E5D9",
  200: "#B4CFBC",
  300: "#8AB397",
  400: "#5C9070",
  500: "#3A7050",
  600: "#23452F",
  700: "#1B3725",
  800: "#23452F",
  900: "#1A3524",
  950: "#14281B",
};

module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: green, // CHANGED
        ocean: green, // CHANGED
        blue: green, // CHANGED
        indigo: green, // CHANGED
        teal: { 400: "#FF7A59" }, // CHANGED: footer icons become coral
        // CHANGED: greys become warm cream and dark green
        slate: {
          50: "#F5EDDC",
          100: "#EEE4D0",
          200: "#E2D6BD",
          300: "#CDBFA3",
          400: "#8F9385",
          500: "#5F6B5F",
          600: "#4A584C",
          700: "#354638",
          800: "#23452F",
          850: "#1C3826",
          900: "#14281B",
          950: "#0E1C13",
        },
        forest: "#23452F",
        cream: "#F5EDDC",
        coral: "#FF7A59",
        ink: "#14281B",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

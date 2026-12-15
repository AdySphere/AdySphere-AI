/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Segoe UI"', '"Segoe UI Web (West European)"', "-apple-system", "BlinkMacSystemFont", "Roboto", "Helvetica Neue", "sans-serif"],
      },
      colors: {
        shell: "#1f2a37",        // top app bar
        brand: { DEFAULT: "#0f6cbd", dark: "#0c5aa0", light: "#ebf3fc" },
        canvas: "#f3f2f1",       // page background
        line: "#e1dfdd",         // dividers
        ink: { DEFAULT: "#242424", soft: "#605e5c", faint: "#8a8886" },
      },
      boxShadow: { card: "0 1.6px 3.6px rgba(0,0,0,.13), 0 .3px .9px rgba(0,0,0,.11)" },
    },
  },
  plugins: [],
};

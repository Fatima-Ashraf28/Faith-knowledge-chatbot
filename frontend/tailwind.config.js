/** @type {import('tailwindcss').Config} */

// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: "#12ECB9",
        darkgreen: "#147B60",
        lightgray: "#CDCECE",
        softgray: "#DADADA",
      },
    },
  },
  plugins: [],
};

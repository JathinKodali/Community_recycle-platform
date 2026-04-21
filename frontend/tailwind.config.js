/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e7f6ed",
          100: "#d2efd8",
          500: "#09a63e",
          600: "#058d34",
          700: "#047129"
        },
        slatebg: "#f3f5f4"
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.05)"
      }
    }
  },
  plugins: []
};
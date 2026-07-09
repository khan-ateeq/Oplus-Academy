/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0E1A",
        ink2: "#10162A",
        paper: "#F7F8FB",
        accent1: "#FF5C3D",
        accent2: "#FFB020",
      },
      boxShadow: {
        glow: "0 0 40px rgba(255,92,61,0.25)",
      },
    },
  },
  plugins: [],
};

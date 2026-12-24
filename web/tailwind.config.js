/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#09090D",
        panel: "#111116",
        line: "rgba(255,255,255,.075)",
        violet: "#9570F7",
        lilac: "#B7A0FF",
      },
      fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] },
      boxShadow: {
        violet: "0 0 70px rgba(139,92,246,.22)",
        card: "0 18px 60px rgba(0,0,0,.24)",
      },
      backgroundImage: {
        "violet-glow": "radial-gradient(circle at center, rgba(139,92,246,.22), transparent 68%)",
        "hero-grid": "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

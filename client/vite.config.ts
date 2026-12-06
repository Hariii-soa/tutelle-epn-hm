import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
  port: 5173,
  host: true, // pour tester depuis une autre machine du LAN
  proxy: { "/api": { target: "http://localhost:4000", xfwd: true } },
},
});


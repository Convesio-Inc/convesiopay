import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    // In development the browser calls this app's own origin. Vite forwards
    // /api to the Node server in server/, which is the only process that
    // holds the ConvesioPay secret key.
    proxy: {
      "/api": "http://127.0.0.1:8787",
    },
  },
});

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.test.tsx", "server/**/*.test.mjs"],
    coverage: {
      include: ["src/**/*.{ts,tsx}", "server/**/*.mjs"],
      // server/index.mjs is startup wiring (env loading, listen). It is
      // exercised by the runtime smoke test, not unit coverage.
      exclude: ["src/main.tsx", "server/index.mjs", "**/*.test.*"],
      reporter: ["text", "json-summary"],
      thresholds: { lines: 85, branches: 80, functions: 85, statements: 85 },
    },
  },
});

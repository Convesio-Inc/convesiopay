import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // The React plugin only transforms JSX for tests. Production builds are
  // handled by Next.js itself.
  plugins: [react()],
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "app/**/*.test.ts", "app/**/*.test.tsx"],
    coverage: {
      include: ["lib/**/*.ts", "app/api/**/*.ts"],
      reporter: ["text", "json-summary"],
      thresholds: { lines: 85, branches: 80, functions: 85, statements: 85 },
    },
  },
});

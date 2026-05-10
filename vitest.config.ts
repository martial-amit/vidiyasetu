import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * Vitest config — node environment for the pure-logic tests we ship.
 * Anything browser-shaped (React components, DOM hooks) belongs in a
 * future jsdom suite or in Playwright; we don't mix.
 *
 * Path alias `@/` matches Next.js so test files can import from the
 * same paths as production code.
 */
export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "lib/**/*.ts",
        "!lib/**/*.d.ts",
        "!lib/**/types.ts",
      ],
      exclude: [
        "lib/**/*.test.ts",
        "lib/**/*.spec.ts",
      ],
    },
    reporters: process.env.CI ? ["default", "junit"] : ["default"],
    outputFile: { junit: "tests/results/junit.xml" },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});

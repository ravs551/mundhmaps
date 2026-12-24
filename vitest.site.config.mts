import path from "node:path";
import { defineConfig } from "vitest/config";

// The built site in a real browser. Run `npm run build` first.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    include: ["tests/site/**/*.test.ts"],
    testTimeout: 60_000,
    hookTimeout: 60_000,
  },
});

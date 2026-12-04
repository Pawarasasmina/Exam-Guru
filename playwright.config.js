import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  use: { baseURL: "http://localhost:5173", channel: "msedge", headless: true },
  webServer: {
    command:
      "node frontend/node_modules/vite/bin/vite.js frontend --host localhost",
    url: "http://localhost:5173",
    reuseExistingServer: true,
    timeout: 30000,
  },
});

import { defineConfig } from "@playwright/test";
const port = Number(process.env.PLAYWRIGHT_PORT || 5173);
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  use: {
    baseURL: `http://localhost:${port}`,
    channel: "msedge",
    headless: true,
  },
  webServer: {
    command: `node frontend/node_modules/vite/bin/vite.js frontend --host localhost --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 30000,
  },
});

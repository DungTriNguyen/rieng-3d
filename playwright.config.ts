import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

/** Kiểm trên đúng môi trường Cloudflare giả lập. Web chưa chạy thì tự build và mở, mất khoảng một phút. */
const goc = process.env.GOC ?? "http://localhost:8787";
const chromium = process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "tests/trinh-duyet",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: {
    baseURL: goc,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    trace: "retain-on-failure",
    launchOptions: existsSync(chromium) ? { executablePath: chromium } : {},
  },
  webServer: { command: "npm run preview", url: goc, reuseExistingServer: true, timeout: 240_000 },
});

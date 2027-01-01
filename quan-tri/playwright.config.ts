import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

/** Chạy trên Worker giả lập với kho trống, tách khỏi kho dùng khi tự bấm thử bằng `npm run quan-tri`. */
const CONG = 8791;
const KHO = "quan-tri/.wrangler/thu";
const chromium = process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "thu",
  outputDir: "../test-results/quan-tri",
  // Các bài dùng chung một kho dữ liệu nên chạy lần lượt.
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${CONG}`,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    viewport: { width: 390, height: 844 },
    trace: "retain-on-failure",
    launchOptions: existsSync(chromium) ? { executablePath: chromium } : {},
  },
  webServer: {
    cwd: "..",
    command: `rm -rf ${KHO} && npm run build:quan-tri && wrangler dev -c quan-tri/wrangler.jsonc --port ${CONG} --persist-to ${KHO} --var EMAIL_QUAN_TRI:chu-shop@example.com`,
    url: `http://localhost:${CONG}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});

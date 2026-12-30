import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { RONG, TRANG } from "./trang";

for (const rong of RONG) {
  test.describe(`${rong} px`, () => {
    test.use({
      viewport: { width: rong, height: rong < 768 ? 800 : 900 },
      isMobile: rong < 1024,
      hasTouch: rong < 1024,
    });

    for (const duong of TRANG) {
      test(`${duong} không tràn ngang, không lỗi`, async ({ page }) => {
        const loi: string[] = [];
        page.on("pageerror", (e) => loi.push(String(e)));
        page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && loi.push(m.text()));
        await page.goto(duong, { waitUntil: "networkidle" });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        ).toBe(0);
        await expect(page.locator("h1")).toHaveCount(1);
        expect(loi).toEqual([]);

        if (rong >= 1024) return;
        // Vùng bấm từ 44 px, trừ link nằm trong câu. Ô nhập từ 16 px để iPhone không tự phóng to.
        const nho = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>("button, a, input:not([type=radio]), select, textarea, summary")]
            .filter((e) => e.checkVisibility() && !e.closest("p") && !e.matches("a[href='#noi-dung']"))
            .map((e) => ({
              e: e.textContent?.trim().slice(0, 40) || e.tagName,
              cao: Math.round(e.getBoundingClientRect().height),
            }))
            .filter((x) => x.cao < 44),
        );
        expect(nho).toEqual([]);
        const chuNho = await page.evaluate(() =>
          [...document.querySelectorAll("input:not([type=radio]), select, textarea")]
            .map((e) => parseFloat(getComputedStyle(e).fontSize))
            .filter((co) => co < 16),
        );
        expect(chuNho).toEqual([]);
      });
    }
  });
}

for (const [rong, giaoDien] of [
  [390, "toi"],
  [1440, "toi"],
  [390, "sang"],
  [1440, "sang"],
] as const) {
  for (const duong of TRANG) {
    test(`tiếp cận ${rong} px, giao diện ${giaoDien} ${duong}`, async ({ page }) => {
      await page.setViewportSize({ width: rong, height: 900 });
      await page.addInitScript((gd) => localStorage.setItem("p6-giao-dien", gd), giaoDien);
      await page.goto(duong, { waitUntil: "networkidle" });
      const kq = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(
        kq.violations.map(
          (v) =>
            `${v.id}: ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(" "))
              .join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}

for (const duong of ["/", "/lam-rieng", "/dat-nhom", "/cach-dat", "/mon/moc-khoa-ten"])
  test(`${duong}: phông tới trễ thì trang không nhảy quá 0,1`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("**/*.woff2", async (r) => {
      await new Promise((xong) => setTimeout(xong, 1200));
      await r.continue();
    });
    await page.addInitScript(() => {
      const w = window as unknown as { nhay: number };
      w.nhay = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) w.nhay += (e as unknown as { value: number }).value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(duong);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => (window as unknown as { nhay: number }).nhay)).toBeLessThan(0.1);
  });

test("đầu trang chủ trong suốt trên ảnh, cuộn xuống thì có nền, trang khác luôn có nền", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const nen = () => page.locator(".dau-trang").evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.goto("/", { waitUntil: "networkidle" });
  expect(await nen()).toBe("rgba(0, 0, 0, 0)");
  expect((await page.locator(".day-nha").boundingBox())!.y).toBe(0);
  await page.mouse.wheel(0, 700);
  await expect.poll(nen).toBe("rgb(236, 235, 232)");
  await page.goto("/lam-rieng");
  expect(await nen()).toBe("rgb(236, 235, 232)");
  await expect(page.locator("header nav a[aria-current=page]")).toHaveText("Làm riêng");
});

test("số món đã lưu hiện trên hình danh sách ở đầu trang", async ({ page }) => {
  await page.goto("/mon/can-nha-nho", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  await expect(page.locator("header").getByRole("link", { name: "Danh sách (1)" })).toBeVisible();
});

import { expect, test, type Page } from "@playwright/test";

const mauNen = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const mauThanh = (page: Page) => page.locator('meta[name="theme-color"]').getAttribute("content");
const TOI = "rgb(35, 34, 33)";
const SANG = "rgb(236, 235, 232)";

test("mặc định là giao diện sáng, kể cả khi máy đang để tối", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/mon");
  expect(await mauNen(page)).toBe(SANG);
});

test("đổi sang tối thì nhớ cho trang sau và lần sau", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/mon");
  await page.getByRole("button", { name: "Đổi sang giao diện tối" }).click();
  expect(await mauNen(page)).toBe(TOI);
  await expect.poll(() => mauThanh(page)).toBe("#232221");
  // Chữ trên logo đổi theo nền, mái nhà giữ màu cam khi khách chưa chọn màu.
  const net = (i: number) =>
    page.evaluate((x) => getComputedStyle(document.querySelectorAll("header svg[role=img] path")[x]!).fill, i);
  expect(await net(0)).toBe("rgb(241, 240, 238)");
  expect(await net(1)).toBe("rgb(255, 148, 22)");

  await page.locator("header nav a[href='/cach-dat']").click();
  await expect(page).toHaveURL(/\/cach-dat$/);
  expect(await mauNen(page)).toBe(TOI);

  await page.reload();
  expect(await mauNen(page)).toBe(TOI);
  await page.getByRole("button", { name: "Đổi sang giao diện sáng" }).click();
  expect(await mauNen(page)).toBe(SANG);
});

test("mở lại trang thì tối ngay từ khung hình đầu, không nháy màu sáng", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("p6-giao-dien", "toi"));
  // Chặn mã của web: chỉ còn đoạn đặt giao diện nằm sẵn trong trang.
  await page.route(/\/_next\/static\/.*\.js/, (r) => r.abort());
  await page.goto("/");
  expect(await mauNen(page)).toBe(TOI);
});

test("tiêu đề ra đúng Archivo bản rộng, không phải phông thay thế", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const [rong, thuong] = await page.evaluate(async () => {
    await document.fonts.ready;
    const ho = getComputedStyle(document.documentElement).getPropertyValue("--f-b").split(",")[0]!;
    const c = document.createElement("canvas").getContext("2d")!;
    return ["expanded", "normal"].map((r) => {
      c.font = `${r} 800 100px ${ho}`;
      return c.measureText("Riêng").width;
    });
  });
  expect(rong! / thuong!).toBeGreaterThan(1.12);
  const kieu = await page.locator("h1").evaluate((e) => getComputedStyle(e).fontStretch);
  expect(kieu).toBe("125%");
});

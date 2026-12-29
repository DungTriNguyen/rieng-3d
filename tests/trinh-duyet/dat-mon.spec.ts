import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("tên gõ ở món này thì sang món khác vẫn còn", async ({ page }) => {
  await page.goto("/mon/moc-khoa-ten", { waitUntil: "networkidle" });
  await page.getByLabel("Tên trên móc khóa").fill("Bảo Châu");
  await expect(page.locator(".ten-mau")).toHaveText("Bảo Châu");
  await page.goto("/mon/ten-dung", { waitUntil: "networkidle" });
  await expect(page.getByLabel("Tên cần dựng")).toHaveValue("Bảo Châu");
});

test("món một chữ cái thì tên dài bị báo và chưa cho gửi", async ({ page }) => {
  await page.goto("/mon/chu-cai-dau", { waitUntil: "networkidle" });
  const o = page.getByLabel("Một chữ cái hoặc số");
  for (const chu of ["Đ", "W", "7"]) {
    await o.fill(chu);
    await expect(o).toHaveAttribute("aria-invalid", "false");
  }
  await o.fill("Minh Anh");
  await expect(o).toHaveAttribute("aria-invalid", "true");
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("mẫu chữ không tràn khung: tên ngắn, tên dài, chữ hoa rộng", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/mon/can-nha-nho", { waitUntil: "networkidle" });
  for (const ten of ["An", "Nguyễn Hoàng Bảo Ngọc", "MMMMWWWWMMMM", "Lê"]) {
    await page.getByLabel("Tên hoặc số nhà").fill(ten);
    await expect(page.locator(".ten-mau span")).toHaveText(ten);
    const [chu, khung] = await page.evaluate(() =>
      [".ten-mau span", ".ten-mau"].map((s) => document.querySelector(s)!.getBoundingClientRect().width),
    );
    expect(chu!, ten).toBeLessThan(khung!);
  }
});

test("bấm gửi khi phông chưa tải xong thì đợi đo xong, tên quá dài không lọt", async ({ page }) => {
  let tha!: () => void;
  const cho = new Promise<void>((xong) => (tha = xong));
  await page.route(/\.woff2/, async (r) => {
    await cho;
    await r.continue();
  });
  await page.goto("/mon/chu-cai-dau", { waitUntil: "domcontentloaded" });
  const o = page.getByLabel("Một chữ cái hoặc số");
  // Mẫu chữ đổi theo là lúc trang đã chạy, bấm trước đó thì chưa có gì để kiểm.
  await expect(async () => {
    await o.fill("");
    await o.fill("Minh Anh");
    await expect(page.locator(".ten-mau")).toHaveText("Minh Anh", { timeout: 300 });
  }).toPass();
  await expect(page.getByRole("button", { name: "Lưu vào danh sách" })).toBeDisabled();
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  tha();
  await expect(o).toHaveAttribute("aria-invalid", "true");
  await expect(o).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("chọn kiểu, số lượng thì giá và mã đổi, lời nhắn ghi đủ", async ({ page }) => {
  await page.goto("/mon/can-nha-nho", { waitUntil: "networkidle" });
  await page.getByLabel("Tên hoặc số nhà").fill("Minh Khôi");
  await page.getByRole("radio", { name: /Khắc nổi/ }).check();
  await page.getByRole("button", { name: "Thêm một" }).click();
  await expect(page.locator("main")).toContainText("280.000đ");
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  const loi = page.getByRole("dialog").getByRole("textbox");
  await expect(loi).toHaveValue(/Chữ cần in: Minh Khôi/);
  await expect(loi).toHaveValue(/Khắc nổi.*Số lượng: 2/);
  const tin = await loi.inputValue();
  const ma = /Mã đối chiếu: (\S+)/.exec(tin)![1]!;
  const link = new URL(/Xem lại: (\S+)/.exec(tin)![1]!);

  await page.goto(link.pathname + link.search, { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 2, name: /Minh Khôi/ })).toBeVisible();
  await expect(page.locator("main")).toContainText(ma);
  await expect(page.locator("main")).toContainText("280.000đ");
});

for (const [duong, nhan] of [
  ["/mon/can-nha-nho", "Tên hoặc số nhà"],
  ["/mon/moc-khoa-ten", "Tên trên móc khóa"],
] as const)
  test(`bàn phím đang mở ở ${duong} thì thấy cả mẫu chữ và ô đang gõ`, async ({ page }) => {
    await page.goto(duong, { waitUntil: "networkidle" });
    // Bàn phím chiếm chừng 350 px, trình duyệt trong Zalo và Facebook co luôn khung trang lại.
    await page.setViewportSize({ width: 390, height: 494 });
    const o = page.getByLabel(nhan);
    await o.tap();
    await expect(page.locator(".thanh-day")).toBeHidden();
    // Tâm của mẫu chữ phải nằm dưới thanh đầu trang và trên ô gõ, đó là chỗ có chữ.
    await expect
      .poll(async () => {
        const h = (await page.locator(".ten-mau").boundingBox())!;
        const g = (await o.boundingBox())!;
        const giua = h.y + h.height / 2;
        return giua > 80 && giua < g.y && g.y + g.height <= 494;
      })
      .toBe(true);
  });

test("link sửa bậy thì vẫn mở được bản mặc định", async ({ page }) => {
  await page.goto("/xem/can-nha-nho?ten=%3Cimg%20src%3Dx%3E&kieu=la&mau=xanh&sl=-5", { waitUntil: "networkidle" });
  await expect(page.locator("main")).toContainText("Khắc chìm");
  expect(await page.locator("main img[src=x]").count()).toBe(0);
});

test("thực đơn điện thoại mở, đóng bằng Esc, chọn thì sang trang", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const mo = page.getByRole("button", { name: "Mở thực đơn" });
  await mo.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(mo).toBeFocused();
  await mo.click();
  await page.getByRole("dialog").getByRole("link", { name: "Bàn làm việc" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("bàn làm việc");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("lọc món theo nhóm", async ({ page }) => {
  await page.goto("/mon", { waitUntil: "networkidle" });
  await expect(page.locator(".luoi-mon > li")).toHaveCount(4);
  await page.getByRole("button", { name: "Bàn làm việc" }).click();
  await expect(page.locator(".luoi-mon > li")).toHaveCount(3);
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("vẫn đọc được giá, thông số và link sang trang khác", async ({ page }) => {
    await page.goto("/mon/can-nha-nho");
    await expect(page.locator("main")).toContainText("120.000đ");
    await expect(page.locator("main")).toContainText("Cao 6 cm");
    await page.goto("/mon");
    await expect(page.locator(".luoi-mon a")).toHaveCount(4);
  });
});

import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("trang màu nhựa: đủ 5 ảnh đúng màu, bấm màu nào cả web theo màu đó", async ({ page }) => {
  await page.goto("/mau-nhua", { waitUntil: "networkidle" });
  const the = page.locator("main label");
  await expect(the).toHaveCount(5);
  const nguon = await the.locator("img").evaluateAll((ds) => ds.map((e) => (e as HTMLImageElement).src));
  for (const [i, m] of ["cam", "do", "xanh-la", "trang", "den"].entries())
    expect(nguon[i]).toContain(`can-nha-nho-1-${m}.`);
  await expect(the.getByText("Ảnh minh họa")).toHaveCount(5);
  await page.getByRole("radio", { name: "Đỏ" }).check();
  await expect
    .poll(() =>
      page
        .locator(".dau-trang .nut-son")
        .first()
        .evaluate((e) => getComputedStyle(e).backgroundColor),
    )
    .toBe("rgb(229, 50, 45)");
  await page.locator("main").getByRole("link", { name: "Móc khóa tên" }).click();
  await expect(page.getByRole("radio", { name: "Đỏ" })).toBeChecked();
  await expect(page.getByRole("link", { name: "Xem màu và loại nhựa" })).toHaveAttribute("href", "/mau-nhua");
});

for (const [ta, ten, bao] of [
  ["tên quá dài", "Nguyễn Hoàng Phương Uyên Thảo Nguyên", /dài quá chừng \d+%/],
  ["ký tự không in được", "An 😀", /Không in được ký tự 😀/],
] as const)
  test(`link xem lại có ${ta}: báo rõ, chưa cho gửi, sửa lại vẫn còn đủ tên`, async ({ page }) => {
    await page.goto(`/xem/can-nha-nho?ten=${encodeURIComponent(ten)}&mau=do`, { waitUntil: "networkidle" });
    await expect(page.locator("main")).toContainText(bao);
    await expect(page.getByRole("button", { name: "Nhắn shop đặt món này" })).toHaveCount(0);
    await page.getByRole("link", { name: "Sửa lại" }).click();
    await expect(page.getByLabel("Tên hoặc số nhà")).toHaveValue(ten);
    await expect(page.getByRole("radio", { name: "Đỏ" })).toBeChecked();
  });

test("mở link xem lại ở máy khác: đúng tên, màu, kiểu, số lượng và mã đối chiếu", async ({ page, browser }) => {
  await page.goto("/mon/can-nha-nho", { waitUntil: "networkidle" });
  await page.getByLabel("Tên hoặc số nhà").fill("Quỳnh");
  await page.getByRole("radio", { name: /Khắc nổi/ }).check();
  await page.getByRole("radio", { name: "Xanh lá" }).check();
  await page.getByRole("button", { name: "Thêm một" }).click();
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
  expect(tin).toContain("Tạm tính: 280.000đ, chưa gồm phí giao");
  const link = /Xem lại: (\S+)/.exec(tin)![1]!;
  const ma = /Mã đối chiếu: (\S+)/.exec(tin)![1]!;

  const may = await (await browser.newContext()).newPage();
  await may.goto(link, { waitUntil: "networkidle" });
  const xem = may.locator("main");
  for (const x of ["Chữ “Quỳnh”", "Khắc nổi", "Xanh lá", "280.000đ", ma]) await expect(xem).toContainText(x);
  await may.context().close();
});

test("món có giá theo độ dài tên thì nói rõ ở trang và trong lời nhắn", async ({ page }) => {
  await page.goto("/mon/ten-dung", { waitUntil: "networkidle" });
  await expect(page.locator("form")).toContainText("Giá đổi theo độ dài tên");
  await page.getByLabel("Tên cần dựng").fill("Khôi");
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(
    /Tạm tính: từ 190\.000đ, chưa gồm phí giao\nGiá đổi theo chữ/,
  );
});

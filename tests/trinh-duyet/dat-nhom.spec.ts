import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const mo = (page: Page) => page.goto("/dat-nhom", { waitUntil: "networkidle" });
const oDan = (page: Page) => page.getByLabel("Dán danh sách tên, mỗi dòng một tên");
const nut = (page: Page) => page.getByRole("button", { name: "Nhắn shop cả danh sách" });
const tin = (page: Page) => page.getByRole("dialog").getByRole("textbox");

test("báo trùng, quá dài, ký tự lạ và chưa cho gửi, sửa ngay tại dòng rồi gửi được", async ({ page }) => {
  await mo(page);
  await nut(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("form")).toContainText("Bạn dán ít nhất một tên");

  await oDan(page).fill("1. An\n2. Nguyễn Hoàng Phương Uyên\n3. an\n4. Bình 😀");
  const bao = page.locator("#nhom-bao");
  await expect(bao).toContainText("4 tên.");
  await expect(bao).toContainText("Có 2 bạn tên An");
  await expect(bao).toContainText(/Nguyễn Hoàng Phương Uyên: dài quá chừng \d+%/);
  await expect(bao).toContainText("Bình 😀: không in được 😀");
  await expect(page.locator(".moc-phang")).toHaveText(["An", "Nguyễn Hoàng Phương Uyên", "an", "Bình 😀"]);
  await nut(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(oDan(page)).toBeFocused();

  await page.getByLabel("Sửa tên Nguyễn Hoàng Phương Uyên").fill("Phương Uyên");
  await page.getByLabel("Sửa tên Nguyễn Hoàng Phương Uyên").press("Enter");
  await page.getByLabel("Sửa tên Bình 😀").fill("Bình");
  await page.getByLabel("Sửa tên Bình 😀").blur();
  await expect(oDan(page)).toHaveValue("An\nPhương Uyên\nan\nBình");
  await nut(page).click();
  await expect(tin(page)).toHaveValue(
    /4 cái:\n1\. An\n2\. Phương Uyên\n3\. an\n4\. Bình\n\nMàu chung: Cam\n.*220\.000đ/,
  );
});

test("mỗi người một màu: thêm người, đổi tên thì màu đi theo đúng người, tải lại vẫn còn", async ({ page }) => {
  await mo(page);
  await oDan(page).fill("An\nBình\nAn");
  await page.getByRole("radio", { name: "Mỗi người một màu" }).check();
  await page.getByLabel("Màu của Bình").selectOption({ label: "Đỏ" });
  await page.getByLabel("Màu của An").nth(1).selectOption({ label: "Đen" });
  await oDan(page).fill("Chi\nAn\nBình 😀\nAn");
  await oDan(page).fill("Chi\nAn\nBình\nAn");
  await expect(page.getByLabel("Màu của Bình")).toHaveValue("do");
  await page.getByRole("radio", { name: "Xanh lá" }).check();
  await page.reload();
  await expect(page.locator(".dong-ten select")).toHaveCount(4);
  await nut(page).click();
  await expect(tin(page)).toHaveValue(
    /1\. Chi, xanh lá\n2\. An, xanh lá\n3\. Bình, đỏ\n4\. An, đen\n\nSố cái theo màu: Đỏ 1, Xanh lá 2, Đen 1/,
  );
});

test("tên không rời máy khách: không có trong địa chỉ, yêu cầu mạng hay localStorage, xóa được", async ({ page }) => {
  const goi: string[] = [];
  page.on("request", (r) => goi.push(decodeURIComponent(r.url()) + (r.postData() ?? "")));
  await mo(page);
  await oDan(page).fill("Tên Riêng Tư");
  await nut(page).click();
  await expect(page.getByRole("dialog").or(page.locator("#nhom-bao .text-loi")).first()).toBeVisible();
  expect(goi.filter((x) => x.includes("Riêng Tư"))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("Riêng Tư");
  expect(page.url()).not.toContain("?");
  await page.reload();
  await page.getByRole("button", { name: "Xóa danh sách" }).click();
  await expect(oDan(page)).toHaveValue("");
  expect(await page.evaluate(() => JSON.stringify(sessionStorage))).not.toContain("Riêng Tư");
});

test("từ trang món sang thì chọn sẵn món và kiểu, cộng đúng giá", async ({ page }) => {
  await page.goto("/mon/can-nha-nho", { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: /Khắc nổi/ }).check();
  await page.getByRole("link", { name: "Đặt món này cho cả nhóm" }).click();
  await expect(page.getByRole("radio", { name: /Căn nhà nhỏ/ })).toBeChecked();
  await oDan(page).fill("An\nTú");
  await expect(page.locator("form")).toContainText("280.000đ");
  await nut(page).click();
  await expect(tin(page)).toHaveValue(/Căn nhà nhỏ \(P6-01\).*2 cái:[\s\S]*Kiểu: Khắc nổi/);
});

test("dán 200 dòng từ Excel: đủ 200 tên, dư thì báo và chưa cho gửi, không tràn ở 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await mo(page);
  const dong = (n: number) => "STT\tTên\n" + Array.from({ length: n }, (_, i) => `${i + 1}\tAn ${i}`).join("\n");
  await oDan(page).fill(dong(203));
  await expect(page.locator("#nhom-bao")).toContainText("đang thừa 3");
  await nut(page).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await oDan(page).fill(dong(200));
  await page.getByRole("radio", { name: "Mỗi người một màu" }).check();
  await expect(page.locator(".dong-ten")).toHaveCount(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await nut(page).click();
  await expect(tin(page)).toHaveValue(/200\. An 199\n/);
});

test("bảng giá có đủ bốn mốc, ô chưa có giá đọc ra là chưa chốt, không tràn ở 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await mo(page);
  const bang = page.locator(".bang-gia");
  const nhan = bang.locator("tbody tr").first().locator("[data-cot]");
  expect(await nhan.evaluateAll((ds) => ds.map((e) => e.getAttribute("data-cot")))).toEqual(
    expect.arrayContaining(["Từ 10 cái", "Từ 30 cái", "Từ 50 cái", "Từ 100 cái"]),
  );
  await expect(bang.locator("tbody tr")).toHaveCount(3);
  await expect(bang.locator("tbody tr").first().locator(".o-gia")).toHaveCount(4);
  for (const o of await bang.locator(".o-gia").all()) await expect(o).toHaveText(/\d\.\d{3}đ|chưa/i);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

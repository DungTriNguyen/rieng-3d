import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("lưu hai món, sửa số lượng, gửi shop một lời nhắn", async ({ page }) => {
  await page.goto("/mon/can-nha-nho?ten=Nh%C3%A0%20An", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  await expect(page.locator("main")).toContainText("Danh sách của bạn có 1 món");
  await page.goto("/mon/moc-khoa-ten?ten=An&sl=3", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  await page.getByRole("link", { name: "Xem danh sách" }).click();

  await expect(page).toHaveURL(/\/danh-sach$/);
  const dong = page.locator("main li").filter({ hasText: "Căn nhà nhỏ" });
  await dong.getByRole("button", { name: "Thêm một" }).click();
  await expect(page.locator("main")).toContainText("405.000đ");
  await page.getByRole("button", { name: "Gửi shop cả 2 món" }).click();
  const loi = page.getByRole("dialog").getByRole("textbox");
  await expect(loi).toHaveValue(/1\. Căn nhà nhỏ \(P6-01\)\nChữ: Nhà An\. .*số lượng 2/);
  await expect(loi).toHaveValue(/2\. Móc khóa tên \(P6-03\)/);
  await page.keyboard.press("Escape");

  await page.reload();
  await expect(dong.getByRole("status").or(dong.locator("output"))).toHaveText("2");
  await dong.getByRole("button", { name: /^Bỏ/ }).click();
  await expect(dong).toHaveCount(0);
  await page.getByRole("button", { name: /^Bỏ/ }).click();
  await expect(page.getByRole("heading", { name: "Chưa lưu món nào" })).toBeVisible();
});

test("danh sách có món thì không tràn ngang và đạt tiếp cận ở 360 px", async ({ page }) => {
  const mon = (slug: string, chu: string, kieu: string, mau: string, soLuong: number) => ({
    slug,
    chon: { chu, kieu, mau, soLuong },
  });
  const ds = [
    mon("ten-dung", "Gia đình Nguyễn Hoàng Phương Uyên", "dung-khoi", "do", 99),
    mon("moc-khoa-ten", "", "dung-khoi", "trang", 1),
  ];
  await page.addInitScript((x) => localStorage.setItem("p6-danh-sach", x), JSON.stringify(ds));
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/danh-sach", { waitUntil: "networkidle" });
  await expect(page.locator("main li").filter({ has: page.locator("output") })).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
});

test("danh sách trong máy bị hỏng thì trang vẫn mở được", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("p6-danh-sach", '[{"slug":"khong-co","chon":{}},7'));
  await page.goto("/danh-sach");
  await expect(page.getByRole("heading", { name: "Chưa lưu món nào" })).toBeVisible();
});

test("món shop không còn nhận thì khách dọn được khỏi danh sách", async ({ page }) => {
  await page.goto("/danh-sach");
  await page.evaluate(() => {
    const chon = { chu: "An", kieu: "dung-khoi", mau: "trang", soLuong: 1 };
    localStorage.setItem(
      "p6-danh-sach",
      JSON.stringify([
        { slug: "mon-cu", chon },
        { slug: "moc-khoa-ten", chon },
      ]),
    );
  });
  // Không đợi mạng rảnh: tải lại lúc trang cũ còn đang tải trước thì Playwright đếm sót, đợi mãi không xong.
  await page.reload();
  await expect(page.locator("main")).toContainText("1 món đã lưu nay shop không còn nhận");
  await page.getByRole("button", { name: "Dọn món đó" }).click();
  await expect(page.locator("main")).not.toContainText("không còn nhận");
  await expect(page.getByRole("button", { name: "Gửi shop món này" })).toBeVisible();
  const con = await page.evaluate(() => localStorage.getItem("p6-danh-sach"));
  expect(con).not.toContain("mon-cu");
});

test("trang làm riêng ghép các ô thành lời nhắn", async ({ page }) => {
  await page.goto("/lam-rieng", { waitUntil: "networkidle" });
  await page.getByLabel("Bạn cần món gì").fill("Kệ chìa khóa");
  await page.getByLabel("Cần trước ngày").fill("2027-03-08");
  await page.getByRole("button", { name: "Soạn lời nhắn" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(/Cần trước ngày: 8\/3\/2027$/);
  await page.keyboard.press("Escape");
  await page.getByRole("radio", { name: "Hình phác tay" }).check();
  await page.getByRole("button", { name: "Soạn lời nhắn" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(
    /Món: Kệ chìa khóa\nCần trước ngày: 8\/3\/2027\n\nMình gửi hình phác tay/,
  );
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("chính sách, hỏi đáp vẫn đọc được", async ({ page }) => {
    await page.goto("/chinh-sach/doi-tra");
    await expect(page.locator("main")).toContainText("trong 7 ngày");
    await page.goto("/hoi-dap");
    await expect(page.locator("details")).not.toHaveCount(0);
    await page.goto("/danh-sach");
    await expect(page.locator("main")).toContainText("cần bật JavaScript");
  });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { DS_TEP_SUA } from "@/domain/tep-sua";
import type { TrangThai } from "../chung/api";

const LUC = "2027-01-02T01:00:00.000Z";
const giaTrangThai = (page: Page, t: Partial<TrangThai>) =>
  page.route("**/api/trang-thai", (r) =>
    r.fulfill({ json: { daSua: [], dang: { ban: 3, luc: LUC }, web: null, ...t } satisfies TrangThai }),
  );
const web = (ban: number) => ({ ban, luc: null, diaChi: "https://web-khach.test" });

test.describe.configure({ mode: "serial" });

test("sửa link Zalo, lưu, rồi đưa lên web", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Chưa sửa gì");
  await page.getByRole("link", { name: /Liên hệ và người bán/ }).click();
  await expect(page.getByRole("button", { name: "Lưu" })).toBeDisabled();

  const zalo = page.getByLabel("Zalo", { exact: true });
  await zalo.fill("0901 234 567");
  await zalo.blur();
  await expect(zalo).toHaveValue("https://zalo.me/0901234567");
  await expect(page.getByRole("link", { name: "Mở thử Zalo" })).toHaveAttribute("href", "https://zalo.me/0901234567");
  await page.getByLabel("Địa chỉ").fill("  Cần Thơ ");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Khách chưa thấy");
  await expect(page.getByLabel("Địa chỉ")).toHaveValue("Cần Thơ");

  await page.getByRole("link", { name: "Đưa lên web" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("1 mục đã sửa, khách chưa thấy");
  await page.getByRole("button", { name: "Đưa lên web" }).click();
  // Máy thử không có Deploy Hook, trang phải nói thật là web chưa dựng lại.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Web chưa nhận bản số 1");

  await page.reload();
  await page.getByRole("link", { name: /Liên hệ và người bán/ }).click();
  await expect(zalo).toHaveValue("https://zalo.me/0901234567");
});

test("tắt một màu, tắt hết thì không cho lưu", async ({ page }) => {
  await page.goto("/#/mau-het");
  const gat = (ten: string) => page.getByRole("switch", { name: `Còn hàng, ${ten}` });
  await expect(gat("Cam")).toBeChecked();
  await expect(page.getByText("web mở ra bằng màu cam")).toBeVisible();
  await gat("Cam").click();
  await expect(page.getByText("web mở ra bằng màu đỏ")).toBeVisible();
  await gat("Cam").click();
  await expect(page.getByRole("button", { name: "Lưu" })).toBeDisabled();

  for (const ten of ["Cam", "Đỏ", "Xanh lá", "Trắng", "Đen"]) await gat(ten).click();
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toHaveText("Phải còn ít nhất một màu để khách chọn.");
  for (const ten of ["Cam", "Xanh lá", "Trắng", "Đen"]) await gat(ten).click();
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Khách chưa thấy");
  await page.reload();
  await expect(gat("Đỏ")).not.toBeChecked();
});

test("giá nhóm: gõ kiểu nào cũng ra đủ số, đắt hơn mốc trước thì báo đúng ô", async ({ page }) => {
  await page.goto("/#/gia-nhom");
  const o = (moc: number) =>
    page.getByRole("group", { name: "Móc khóa tên" }).getByLabel(`Từ ${moc} cái`, { exact: true });
  await o(10).fill("50k");
  await o(30).fill("52000");
  await o(30).blur();
  await expect(o(10)).toHaveValue("50.000");
  await expect(o(10)).toHaveAccessibleDescription(/10 cái là 500\.000đ, rẻ hơn 9%/);
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(o(30)).toBeFocused();
  await expect(o(30)).toHaveAccessibleDescription(/Giá từ 10 cái đang là 50\.000đ/);
  await o(30).fill("bốn lăm");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(o(30)).toHaveAccessibleDescription(/Ghi đủ số đồng/);
  await expect(o(30)).toHaveValue("bốn lăm");
  await o(30).fill("45.000");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Khách chưa thấy");
  await page.reload();
  await expect(o(30)).toHaveValue("45.000");
  await expect(o(50)).toHaveValue("");
});

test("điều khoản: số lẻ gõ dấu phẩy, chốt thì bỏ bản nháp, bốn mục lên cùng lúc", async ({ page, request }) => {
  await page.goto("/#/dieu-khoan");
  await page.getByLabel("Sai số món làm theo số đo").fill("0,3");
  await page.getByLabel("Cạnh dài nhất in liền").fill("25,6");
  await page.getByLabel("Giao chậm nhất").fill("0");
  await page.getByRole("switch", { name: "Tôi đã chốt các con số này" }).check();
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByLabel("Giao chậm nhất")).toBeFocused();
  await page.getByLabel("Giao chậm nhất").fill("4");

  // Về trang đầu khi chưa lưu thì mục đó có nhắc, chữ vừa gõ vẫn còn.
  await page.getByRole("link", { name: "Về trang đầu" }).click();
  await expect(page.getByRole("link", { name: /Điều khoản/ })).toContainText("Có chỗ sửa chưa lưu");
  await page.getByRole("link", { name: /Điều khoản/ }).click();
  await expect(page.getByLabel("Cạnh dài nhất in liền")).toHaveValue("25,6");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Khách chưa thấy");
  const { noiDung } = (await (await request.get("/api/tep/dieu-khoan")).json()) as { noiDung: object };
  expect(noiDung).toMatchObject({ demo: false, saiSoMm: 0.3, canhDaiNhatMm: 256, giaoHangNgay: [1, 4] });
  await page.getByRole("link", { name: "Đưa lên web" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("3 mục đã sửa, khách chưa thấy");
});

test("gõ sai thì không lưu, con trỏ nhảy tới đúng ô sai", async ({ page }) => {
  await page.goto("/#/cua-hang");
  const mst = page.getByLabel("Mã số thuế");
  await mst.fill("123");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Có ô chưa đúng");
  await expect(mst).toBeFocused();
  const [o, thanh] = [await mst.boundingBox(), await page.locator(".thanh-luu").boundingBox()];
  expect(o!.y + o!.height).toBeLessThan(thanh!.y);
  await expect(mst).toHaveAccessibleDescription(/mã số thuế gồm 10 số/i);
  await page.reload();
  await expect(mst).toHaveValue("");
});

test("máy khác vừa lưu thì báo, không đè mất", async ({ page, request, baseURL }) => {
  await page.goto("/#/cua-hang");
  await page.getByLabel("Địa chỉ").fill("Bản ở máy này");
  const { noiDung, lan } = (await (await request.get("/api/tep/cua-hang")).json()) as { noiDung: object; lan: number };
  const khac = await request.put("/api/tep/cua-hang", { data: { noiDung, lan }, headers: { origin: baseURL! } });
  expect(khac.status()).toBe(200);
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("vừa được lưu ở máy khác");
  await expect(page.getByLabel("Địa chỉ")).toHaveValue("Bản ở máy này");
});

test("hết phiên đăng nhập thì chữ vừa gõ vẫn còn", async ({ page }) => {
  await page.goto("/#/cua-hang");
  await page.getByLabel("Địa chỉ").fill("Đang gõ dở");
  await page.route("**/api/tep/cua-hang", (r) => r.fulfill({ status: 401, body: "" }));
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByRole("status")).toContainText("Hết phiên đăng nhập");
  await expect(page.getByLabel("Địa chỉ")).toHaveValue("Đang gõ dở");
});

test("dựng xong thì trang tự báo, không phải tải lại", async ({ page }) => {
  await page.clock.install({ time: new Date(LUC) });
  await giaTrangThai(page, { web: web(2) });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Web đang dựng lại");
  await giaTrangThai(page, { web: web(3) });
  await page.clock.runFor(11_000);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khách đang thấy bản mới nhất");
  await expect(page.getByText("08:00 ngày 2/1/2027")).toBeVisible();
  await expect(page.getByRole("link", { name: "Xem web" })).toHaveAttribute("href", "https://web-khach.test");
});

for (const rong of [360, 1440])
  test(`dùng được ở màn hình ${rong} px, đạt chuẩn tiếp cận`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 800 });
    await giaTrangThai(page, { daSua: ["cua-hang"] });
    for (const duong of ["/", ...DS_TEP_SUA.map((t) => `/#/${t}`)]) {
      await page.goto(duong);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const nho = await page
        .locator("a, button, input")
        .evaluateAll((ds) =>
          ds.filter((x) => (x.closest("label") ?? x).getBoundingClientRect().height < 44).map((x) => x.textContent),
        );
      expect(nho).toEqual([]);
    }
  });

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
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

const anhMau = (ten: string, nen: string, rong = 1200) =>
  sharp({ create: { width: rong, height: rong * 0.8, channels: 3, background: nen } })
    .jpeg()
    .toBuffer()
    .then((buffer) => ({ name: ten, mimeType: "image/jpeg", buffer }));

test("món: tải ảnh theo màu, sửa giá và tên, sai thì mở đúng món có ô sai", async ({ page }) => {
  await page.goto("/#/mon-sua");
  await page.getByRole("link", { name: /Móc khóa tên/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Móc khóa tên");
  await expect(page.getByRole("button", { name: "Lưu" })).toBeDisabled();
  await page.getByLabel("Giá một cái").fill("60k");
  await page.getByRole("link", { name: "Về danh sách món" }).click();
  await expect(page.getByRole("link", { name: /Móc khóa tên/ })).toContainText("60.000đ");

  await page.getByRole("link", { name: /Căn nhà nhỏ/ }).click();
  const cam = page.getByLabel("Thêm ảnh, cam");
  await cam.setInputFiles(await Promise.all([anhMau("1.jpg", "#ff6a1a"), anhMau("2.jpg", "#e05a10")]));
  await expect(page.getByRole("img", { name: /màu cam/ })).toHaveCount(2);
  const dau = await page.getByRole("img", { name: "ảnh 1 màu cam" }).getAttribute("src");
  await page.getByRole("button", { name: "Lên đầu, ảnh 2 màu cam" }).click();
  await expect(page.getByRole("img", { name: "ảnh 2 màu cam" })).toHaveAttribute("src", dau!);
  await page.getByRole("button", { name: "Bỏ ảnh 2 màu cam" }).click();
  await page
    .getByLabel("Thêm ảnh, đỏ")
    .setInputFiles([
      await anhMau("nho.jpg", "#dd2222", 600),
      { name: "chu.heic", mimeType: "image/heic", buffer: Buffer.from("khong phai anh") },
    ]);
  await expect(page.getByText("nho.jpg: ảnh 600 × 480 hơi nhỏ")).toBeVisible();
  await expect(page.getByText("chu.heic: máy này không mở được tệp")).toBeVisible();

  await page.getByRole("switch", { name: "Món này đã in thử" }).check();
  await page.getByLabel("Tên món, tiếng Việt").fill("Nhà mái dốc");
  const tenEn = page.getByLabel("Tên món, tiếng Anh");
  await expect(tenEn).toHaveAccessibleDescription(/xem lại câu này/);
  await tenEn.fill("Pitched roof house");
  await page.getByLabel("Cần biết trước, tiếng Việt").fill("Để trong nhà\n\nNgắn");
  await page.getByRole("link", { name: "Về danh sách món" }).click();
  await page.getByRole("link", { name: /Tên đứng/ }).click();
  await page.getByRole("button", { name: "Lưu" }).click();

  // Ô sai nằm ở món khác thì mở món đó ra.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nhà mái dốc");
  await expect(page.getByLabel("Ngày in thử")).toHaveAccessibleDescription(/Chọn ngày/);
  const luuY = page.getByLabel("Cần biết trước, tiếng Việt");
  await expect(luuY).toHaveAccessibleDescription(/^Đoạn 2: Viết ít nhất 8 ký tự/);
  await expect(page.locator('[aria-invalid="true"]:focus')).toHaveCount(1);
  await page.getByLabel("Ngày in thử").fill("2027-01-02");
  await luuY.fill("Để trong nhà\nTránh nắng rọi thẳng");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.getByLabel("Cần biết trước, tiếng Anh")).toHaveAccessibleDescription(/tiếng Anh có 3/);
  await page.getByLabel("Cần biết trước, tiếng Anh").fill("Keep it indoors\nAway from direct sun");
  await page.getByRole("button", { name: "Lưu" }).click();
  await expect(page.locator(".thanh-luu").getByRole("status")).toContainText("Khách chưa thấy");

  await page.reload();
  await expect(page.getByRole("img", { name: /màu cam/ })).toHaveCount(1);
  const rong = await page.getByRole("img", { name: /màu cam/ }).evaluate((x: HTMLImageElement) => x.naturalWidth);
  expect(rong).toBe(1200);
  await page.goto("/#/gia-nhom");
  await expect(page.getByRole("group", { name: "Nhà mái dốc" })).toBeVisible();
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
    for (const duong of ["/", ...DS_TEP_SUA.map((t) => `/#/${t}`), "/#/mon-sua/can-nha-nho"]) {
      await page.goto(duong);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const nho = await page
        .locator("a, button, input, textarea")
        .evaluateAll((ds) =>
          ds.filter((x) => (x.closest("label") ?? x).getBoundingClientRect().height < 44).map((x) => x.textContent),
        );
      expect(nho).toEqual([]);
    }
  });

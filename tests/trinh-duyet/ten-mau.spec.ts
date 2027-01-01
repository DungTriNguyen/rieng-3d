import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

const THANH = "Tên và màu của bạn";
const mauNut = (page: Page) =>
  page
    .locator(".dau-trang .nut-son")
    .first()
    .evaluate((e) => getComputedStyle(e).backgroundColor);
const anhHien = (page: Page, goc: string) =>
  page
    .locator(`${goc} img`)
    .evaluateAll((ds) =>
      ds
        .filter((e) => e.checkVisibility())
        .map((e) =>
          /-([a-z-]+)\.[0-9a-f]{8}-/
            .exec((e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src)?.[1]
            ?.replace(/^.*-(?=cam|do|xanh-la|trang|den)/, ""),
        ),
    );
const CAM = "rgb(255, 148, 22)";
const DO = "rgb(229, 50, 45)";

test("gõ tên, chọn màu thì cả trang đổi, tải lại và sang trang khác vẫn còn, bỏ được", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Căn này của bạn.");
  expect(await mauNut(page)).toBe(CAM);
  const thanh = page.getByRole("region", { name: THANH });
  await thanh.getByRole("textbox").fill("Đặng Quỳnh");
  await thanh.getByRole("textbox").press("Enter");
  await expect(page.locator("h1")).toContainText("Căn này của Đặng Quỳnh.");
  await thanh.getByRole("radio", { name: "Đỏ" }).check();
  await expect.poll(() => mauNut(page)).toBe(DO);
  // Ảnh cũ nằm dưới một lúc cho khung khỏi trống, rồi chỉ còn ảnh đúng màu.
  await expect.poll(() => anhHien(page, ".day-nha-anh"), { timeout: 8000 }).toEqual(["do"]);

  // Không đợi mạng rảnh khi tải lại, lý do ở thong-tin.spec.ts.
  await page.reload();
  expect(await mauNut(page)).toBe(DO);
  await expect(page.locator("h1")).toContainText("Đặng Quỳnh");
  await page.goto("/mon/moc-khoa-ten");
  await expect(page.getByLabel("Tên trên móc khóa")).toHaveValue("Đặng Quỳnh");
  await expect(page.getByRole("radio", { name: "Đỏ" })).toBeChecked();
  await expect.poll(() => anhHien(page, ".bo-anh")).toEqual(["do"]);

  await page.goto("/");
  await page.getByRole("button", { name: "Về màu của shop" }).last().click();
  await expect.poll(() => mauNut(page)).toBe(CAM);
  await expect(page.getByRole("button", { name: "Về màu của shop" }).last()).toBeDisabled();
});

test("màu lan từ căn nhà, bấm nhanh nhiều màu thì dừng ở màu cuối", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const dangLan = () =>
    page.evaluate(() => {
      const a = document.getAnimations().find((x) => x instanceof CSSAnimation && x.animationName === "lan-mau") as
        CSSAnimation | undefined;
      const k = document.querySelector(".day-nha-ten")!.getBoundingClientRect();
      const goc = document.documentElement.style;
      return a
        ? {
            dai: a.effect!.getTiming().duration,
            lechX: Math.round(parseFloat(goc.getPropertyValue("--lan-x")) - (k.left + k.width / 2)),
            lechY: Math.round(parseFloat(goc.getPropertyValue("--lan-y")) - k.bottom),
          }
        : null;
    });
  const mau = (ten: string) => page.getByRole("region", { name: THANH }).getByRole("radio", { name: ten });
  await mau("Đỏ").check();
  await expect.poll(dangLan, { intervals: [20] }).toEqual({ dai: 400, lechX: 0, lechY: 0 });
  await expect.poll(() => mauNut(page)).toBe(DO);

  // Gọi click trong cùng một lượt để lượt sau tới khi lượt trước còn chờ ảnh.
  await page.evaluate(() => {
    const o = document.querySelectorAll<HTMLInputElement>(".thanh-ten input[type=radio]");
    for (const i of [4, 2, 3, 1]) o[i]!.click();
  });
  await page.waitForTimeout(900);
  expect(await mauNut(page)).toBe(DO);
  await expect(mau("Đỏ")).toBeChecked();
});

test("khách bật giảm chuyển động thì màu đổi ngay, không có hình lan", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  const lan = await page.evaluate(() => {
    let goi = 0;
    document.startViewTransition = (() => goi++) as never;
    document.querySelectorAll<HTMLInputElement>(".thanh-ten input[type=radio]")[1]!.click();
    return { goi, mau: document.documentElement.dataset.mau };
  });
  expect(lan).toEqual({ goi: 0, mau: "do" });
});

test("màu đã chọn hiện ngay từ khung hình đầu, mã màu lạ thì bỏ", async ({ page }) => {
  await page.route(/\/_next\/static\/.*\.js/, (r) => r.abort());
  await page.addInitScript(() => localStorage.setItem("p6-mau", "do"));
  await page.goto("/");
  expect(await mauNut(page)).toBe(DO);
  await page.addInitScript(() => localStorage.setItem("p6-mau", 'x"]{}'));
  await page.goto("/mon");
  expect(await mauNut(page)).toBe(CAM);
});

test("link có màu của người khác: hiện đúng màu trong link, không ghi đè màu của mình", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("p6-mau", "den"));
  await page.goto("/xem/can-nha-nho?ten=An&mau=do", { waitUntil: "networkidle" });
  expect(await mauNut(page)).toBe(DO);
  expect(await anhHien(page, ".bo-anh")).toEqual(["do"]);
  await page
    .locator("header")
    .getByRole("link", { name: /trang chủ/ })
    .click();
  await expect(page.locator("h1")).toContainText("Cả dãy");
  await expect.poll(() => mauNut(page)).toBe("rgb(61, 59, 57)");
});

test("chỉ tải ảnh của màu đang chọn", async ({ page }) => {
  const tai: string[] = [];
  page.on("request", (r) => /\/anh\//.test(r.url()) && tai.push(r.url()));
  await page.goto("/mon", { waitUntil: "networkidle" });
  expect(tai.length).toBeGreaterThan(0);
  expect(tai.filter((u) => /-(do|xanh-la|trang|den)\./.test(u))).toEqual([]);
});

test("ảnh màn đầu trên điện thoại dưới 300 KB", async ({ page }) => {
  let nang = 0;
  page.on("response", async (r) => {
    if (/\/anh\//.test(r.url())) nang += (await r.body()).length;
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(nang).toBeGreaterThan(0);
  expect(nang).toBeLessThan(300_000);
});

test("đổi qua từng màu: chữ trên nút đọc được, nút trắng có viền", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const thanh = page.getByRole("region", { name: THANH });
  const vien = () =>
    page
      .locator(".dau-trang .nut-son")
      .first()
      .evaluate((e) => getComputedStyle(e).borderTopColor);
  await thanh.getByRole("radio", { name: "Trắng" }).check();
  await expect.poll(vien).toBe("rgb(29, 28, 27)");
  await thanh.getByRole("radio", { name: "Xanh lá" }).check();
  await expect.poll(vien).toBe("rgba(0, 0, 0, 0)");
});

test("trang chủ: dán danh sách thấy từng cái, sang trang đặt nhóm vẫn còn", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByLabel("Dán danh sách tên, mỗi dòng một tên").fill("1. An\n2. Bình");
  await expect(page.locator(".moc-phang")).toHaveText(["An", "Bình"]);
  await page.getByRole("link", { name: "Đặt cho cả nhóm" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Móc khóa theo yêu cầu");
  await expect(page.locator(".dong-ten .moc-phang")).toHaveText(["An", "Bình"]);
});

test("tên dài không đè nhãn, không tràn ở 360 px, ô đang gõ rộng hết thanh", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/", { waitUntil: "networkidle" });
  const o = page.getByRole("region", { name: THANH }).getByRole("textbox");
  await o.fill("Nguyễn Hoàng Phương Uyên Thảo Nguyên Anh");
  expect((await o.boundingBox())!.width).toBeGreaterThan(290);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  const chu = (await page.locator(".day-nha-chu").boundingBox())!;
  const nhan = (await page.locator(".day-nha-ten").boundingBox())!;
  expect(nhan.y).toBeGreaterThan(chu.y + chu.height);
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("trang chủ vẫn có ảnh căn nhà màu cam, đủ món và giá", async ({ page }) => {
    await page.goto("/");
    expect(await anhHien(page, ".day-nha-anh")).toEqual(["cam"]);
    await expect(page.locator(".luoi-mon a")).toHaveCount(4);
    await expect(page.locator("main")).toContainText("55.000đ");
    await expect(page.getByRole("region", { name: THANH })).toBeHidden();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import { getKho } from "@/data";

// Món còn là mẫu nên sitemap thật đang trống. Giả như mọi trang đã được lên Google để kiểm phần hai ngôn ngữ.
vi.mock("@/domain/len-google", async (goc) =>
  Object.fromEntries(Object.keys(await goc<object>()).map((k) => [k, () => true])),
);

/** DEPLOY_ENV được đọc lúc nạp tệp, nên đổi biến thì phải nạp lại. */
async function sitemap(moiTruong: string) {
  vi.resetModules();
  vi.stubEnv("DEPLOY_ENV", moiTruong);
  return (await import("@/app/sitemap")).default();
}
afterEach(() => vi.unstubAllEnvs());

describe("sitemap", () => {
  it("bản thử đang chặn Google thì để trống", async () => {
    expect(await sitemap("staging")).toEqual([]);
  });

  it("mỗi trang có đủ hai ngôn ngữ, trỏ qua lại và mặc định là tiếng Việt", async () => {
    const ds = await sitemap("production");
    const mon = await getKho("vi").dsMon();
    const goc = new URL(ds[0]!.url).origin;
    const url = ds.map((x) => x.url);
    expect(new Set(url).size).toBe(url.length);
    for (const m of mon) {
      const [viet, anh] = [`${goc}/mon/${m.slug}`, `${goc}/en/mon/${m.slug}`];
      expect(url).toContain(viet);
      expect(url).toContain(anh);
      for (const u of [viet, anh])
        expect(ds.find((x) => x.url === u)!.alternates?.languages).toEqual({ vi: viet, en: anh, "x-default": viet });
    }
    expect(url.filter((u) => u.includes("/en")).length).toBe(url.length / 2);
  });
});

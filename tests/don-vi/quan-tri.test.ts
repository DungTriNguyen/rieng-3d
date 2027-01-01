import { readFileSync } from "node:fs";
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import { banDangSchema, KHO_BAN_DANG } from "@/domain/ban-dang";
import { xuLyApi } from "../../quan-tri/may-chu/api";
import { kiemCua, tuTrangNay } from "../../quan-tri/may-chu/cua";
import type { Env } from "../../quan-tri/may-chu/env";

/** D1 và R2 giả lập của Cloudflare, chạy trong bộ nhớ. */
let proxy: Awaited<ReturnType<typeof getPlatformProxy<{ DB: D1Database; KHO: R2Bucket }>>>;
beforeAll(async () => {
  proxy = await getPlatformProxy({ configPath: "quan-tri/wrangler.jsonc", persist: false });
}, 30_000);
afterAll(() => proxy.dispose());

const HOOK = "https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/thu";
const goiHook = vi.fn<typeof fetch>();
const docWeb = vi.fn<() => Promise<Response>>();
let env: Env;

beforeEach(async () => {
  const { DB, KHO } = proxy.env;
  await DB.batch(["di_tru", "ban_nhap", "ban_dang"].map((b) => DB.prepare(`DROP TABLE IF EXISTS ${b}`)));
  await KHO.delete(KHO_BAN_DANG.tep);
  goiHook.mockReset().mockResolvedValue(new Response("{}"));
  docWeb.mockReset().mockResolvedValue(new Response("", { status: 404 }));
  env = { DB, KHO, WEB: { fetch: docWeb }, EMAIL_QUAN_TRI: "chu@shop.vn", DEPLOY_HOOK: HOOK };
});

const GOC = "https://quan-tri.test";
const goi = async (kieu: string, duong: string, than?: unknown) => {
  const r = await xuLyApi(
    new Request(GOC + duong, { method: kieu, body: than === undefined ? null : JSON.stringify(than) }),
    env,
    goiHook,
  );
  return { ma: r.status, than: (await r.json()) as Record<string, unknown> };
};
const shop = (zalo: string | null) => ({
  lienHe: { zalo, messenger: null, instagram: null, telegram: null },
  nguoiBan: { ten: null, diaChi: null, maSoThue: null },
});
const ZALO = "https://zalo.me/0901234567";

describe("cửa vào", () => {
  const vao = (access?: { email?: string }, emailCho: string | undefined = "chu@shop.vn") =>
    kiemCua({ access: access && { getIdentity: async () => access } }, { EMAIL_QUAN_TRI: emailCho });

  it("chỉ email trong danh sách mới vào được", async () => {
    expect(await vao({ email: "chu@shop.vn" })).toEqual({ duoc: true });
    expect(await vao({ email: "Chu@Shop.vn" }, " khac@shop.vn, chu@shop.vn ")).toEqual({ duoc: true });
    expect(await vao({ email: "la@gmail.com" })).toMatchObject({ duoc: false });
    expect(await vao({})).toMatchObject({ duoc: false });
  });

  it("chưa bật Access hoặc chưa đặt danh sách email thì không ai vào được", async () => {
    expect(await vao(undefined)).toMatchObject({ duoc: false });
    for (const trong of ["", " , "]) expect(await vao({ email: "chu@shop.vn" }, trong)).toMatchObject({ duoc: false });
    const khongDat = kiemCua({ access: { getIdentity: async () => ({ email: "chu@shop.vn" }) } }, {});
    expect(await khongDat).toMatchObject({ duoc: false });
  });
});

it("lệnh sửa chỉ nhận từ chính trang quản trị", () => {
  const tu = (method: string, origin?: string) =>
    tuTrangNay(new Request(`${GOC}/api/x`, { method, headers: origin ? { origin } : {} }));
  expect([tu("GET"), tu("POST", GOC)]).toEqual([true, true]);
  expect([tu("POST"), tu("PUT", "https://web-la.vn"), tu("POST", "null")]).toEqual([false, false, false]);
});

describe("bản nháp", () => {
  it("chưa sửa gì thì thấy nội dung trong repo, lưu rồi thì thấy bản nháp", async () => {
    expect(await goi("GET", "/api/tep/cua-hang")).toEqual({ ma: 200, than: { noiDung: shop(null), lan: 0 } });
    expect(await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 })).toEqual({
      ma: 200,
      than: { noiDung: shop(ZALO), lan: 1 },
    });
    expect((await goi("GET", "/api/tep/cua-hang")).than).toEqual({ noiDung: shop(ZALO), lan: 1 });
  });

  it("sai thì không lưu, chỉ đúng ô sai", async () => {
    const r = await goi("PUT", "/api/tep/cua-hang", { noiDung: shop("https://t.me/a"), lan: 0 });
    expect(r.ma).toBe(422);
    expect(r.than.loi).toEqual([{ o: "lienHe.zalo", chu: expect.stringContaining("https://zalo.me/") }]);
    expect((await goi("GET", "/api/tep/cua-hang")).than.lan).toBe(0);
  });

  it("hai máy cùng sửa thì máy lưu sau bị báo, không đè mất", async () => {
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    for (const lan of [0, 5]) {
      const r = await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(null), lan });
      expect(r.ma).toBe(409);
    }
    expect((await goi("GET", "/api/tep/cua-hang")).than).toEqual({ noiDung: shop(ZALO), lan: 1 });
  });

  it("tên tệp lạ, thân không phải JSON và địa chỉ lạ đều bị từ chối", async () => {
    for (const ten of ["mon", "anh", "..%2Fcua-hang", "__proto__"])
      expect((await goi("PUT", `/api/tep/${ten}`, { noiDung: {}, lan: 0 })).ma, ten).toBe(404);
    expect((await goi("PUT", "/api/tep/cua-hang", "x")).ma).toBe(400);
    expect((await goi("DELETE", "/api/tep/cua-hang")).ma).toBe(404);
  });
});

describe("đưa lên web", () => {
  const banR2 = async () => banDangSchema.parse(await (await env.KHO.get(KHO_BAN_DANG.tep))?.json());

  it("chưa sửa gì thì không có gì để đưa lên", async () => {
    expect((await goi("POST", "/api/dua-len-web")).ma).toBe(409);
    expect(goiHook).not.toHaveBeenCalled();
  });

  it("lưu một bản có số vào R2 rồi gọi build lại web", async () => {
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    expect((await goi("GET", "/api/trang-thai")).than).toMatchObject({ daSua: ["cua-hang"], dang: null });
    expect(await goi("POST", "/api/dua-len-web")).toMatchObject({ ma: 200, than: { ban: 1, goi: "da-goi" } });
    expect(await banR2()).toMatchObject({ ban: 1, tep: { "cua-hang": shop(ZALO) } });
    expect(goiHook).toHaveBeenCalledExactlyOnceWith(HOOK, { method: "POST" });
    expect((await goi("GET", "/api/trang-thai")).than).toMatchObject({ daSua: [], dang: { ban: 1 } });
  });

  it("sửa tiếp rồi đưa lên thì ra bản số 2, sửa về như cũ thì không tính là đã sửa", async () => {
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    await goi("POST", "/api/dua-len-web");
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(null), lan: 1 });
    expect((await goi("GET", "/api/trang-thai")).than.daSua).toEqual(["cua-hang"]);
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 2 });
    expect((await goi("GET", "/api/trang-thai")).than.daSua).toEqual([]);
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(null), lan: 3 });
    expect((await goi("POST", "/api/dua-len-web")).than.ban).toBe(2);
    expect((await banR2()).tep["cua-hang"]).toEqual(shop(null));
  });

  it("gọi build lỗi thì bấm lại được, không tạo thêm bản mới", async () => {
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    goiHook.mockResolvedValueOnce(new Response("", { status: 500 })).mockRejectedValueOnce(new Error("mất mạng"));
    for (const mong of ["loi", "loi", "da-goi"])
      expect((await goi("POST", "/api/dua-len-web")).than).toMatchObject({ ban: 1, goi: mong });
  });

  it("chưa đặt Deploy Hook thì vẫn lưu bản, và nói rõ là chưa gọi", async () => {
    delete env.DEPLOY_HOOK;
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    expect((await goi("POST", "/api/dua-len-web")).than).toMatchObject({ ban: 1, goi: "chua-dat" });
    expect((await banR2()).ban).toBe(1);
  });

  it("nháp đã lưu mà lược đồ đổi, không còn hợp lệ thì không đưa lên", async () => {
    await goi("PUT", "/api/tep/cua-hang", { noiDung: shop(ZALO), lan: 0 });
    await env.DB.prepare("UPDATE ban_nhap SET noi_dung = '{}'").run();
    expect((await goi("POST", "/api/dua-len-web")).ma).toBe(422);
    expect(await env.KHO.get(KHO_BAN_DANG.tep)).toBeNull();
    expect(goiHook).not.toHaveBeenCalled();
  });
});

describe("web khách đang chạy bản nào", () => {
  it("đọc từ /phien-ban.json, không đọc được thì nói là không biết", async () => {
    expect((await goi("GET", "/api/trang-thai")).than.web).toBeNull();
    docWeb.mockResolvedValue(Response.json({ ban: 4, luc: null, diaChi: "https://shop.vn" }));
    expect((await goi("GET", "/api/trang-thai")).than.web).toEqual({ ban: 4, luc: null, diaChi: "https://shop.vn" });
    docWeb.mockResolvedValue(new Response("<html>"));
    expect((await goi("GET", "/api/trang-thai")).than.web).toBeNull();
    docWeb.mockRejectedValue(new Error("x"));
    expect((await goi("GET", "/api/trang-thai")).than.web).toBeNull();
  });
});

it("tên thùng R2 ở hai nơi khớp nhau", () => {
  expect(readFileSync("quan-tri/wrangler.jsonc", "utf8")).toContain(`"bucket_name": "${KHO_BAN_DANG.thung}"`);
});

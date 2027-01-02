import { readFileSync } from "node:fs";
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getPlatformProxy } from "wrangler";
import { banDangSchema, KHO_BAN_DANG } from "@/domain/ban-dang";
import type { MotMonSua } from "@/domain/mon-sua";
import type { DanhMuc } from "../../quan-tri/chung/api";
import { maAnh } from "../../quan-tri/chung/ma-anh";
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

describe("màu còn hàng, giá nhóm, điều khoản", () => {
  const luu = async (ten: string, sua: (x: never) => unknown) => {
    const { noiDung, lan } = (await goi("GET", `/api/tep/${ten}`)).than;
    return goi("PUT", `/api/tep/${ten}`, { noiDung: sua(noiDung as never), lan });
  };
  const giaMoc = (ds: unknown[]) => (x: { gia: object }) => ({ ...x, gia: { ...x.gia, "moc-khoa-ten": ds } });

  it("danh mục có đủ màu và các món đặt nhóm, kèm giá lẻ", async () => {
    const { mau, nhom } = (await goi("GET", "/api/danh-muc")).than as { mau: { id: string }[]; nhom: object[] };
    expect(mau.map((m) => m.id)).toEqual(["cam", "do", "xanh-la", "trang", "den"]);
    expect(nhom).toContainEqual({ slug: "moc-khoa-ten", ten: "Móc khóa tên", gia: 55000 });
    expect(nhom).toHaveLength(3);
  });

  it("tắt hết màu hoặc ghi màu lạ thì không lưu", async () => {
    const r = await luu("mau-het", () => ["cam", "do", "xanh-la", "trang", "den"]);
    expect(r).toMatchObject({ ma: 422, than: { loi: [{ o: "", chu: expect.stringContaining("ít nhất một màu") }] } });
    expect(await luu("mau-het", () => ["do"])).toMatchObject({ ma: 200, than: { noiDung: ["do"] } });
  });

  it("giá mốc lớn mà đắt hơn, giá thiếu số 0 thì chỉ đúng ô", async () => {
    const r = await luu("gia-nhom", giaMoc([50000, 52000, null, null]));
    expect(r).toMatchObject({ ma: 422, than: { loi: [{ o: "gia.moc-khoa-ten.1" }] } });
    const thieu = await luu("gia-nhom", giaMoc([45, "abc", null, null]));
    const ds = thieu.than.loi as { o: string }[];
    expect(ds.map((l) => l.o)).toEqual(["gia.moc-khoa-ten.0", "gia.moc-khoa-ten.1"]);
    expect((await luu("gia-nhom", giaMoc([50000, null, 45000, 40000]))).ma).toBe(200);
  });

  it("điều khoản sai thì chỉ đúng ô, và lưu rồi thì cả bốn mục lên cùng một bản", async () => {
    const sai = await luu("dieu-khoan", (x: object) => ({ ...x, giaoHangNgay: [4, 2] }));
    expect(sai).toMatchObject({ ma: 422, than: { loi: [{ o: "giaoHangNgay.1" }] } });
    await luu("dieu-khoan", (x: object) => ({ ...x, baoLoiNgay: 10, demo: false }));
    await luu("mau-het", () => ["do"]);
    await luu("gia-nhom", giaMoc([50000, null, null, null]));
    await luu("cua-hang", () => shop(ZALO));
    expect((await goi("GET", "/api/trang-thai")).than.daSua).toEqual(["mau-het", "gia-nhom", "dieu-khoan", "cua-hang"]);
    expect((await goi("POST", "/api/dua-len-web")).ma).toBe(200);
    const { tep } = banDangSchema.parse(await (await env.KHO.get(KHO_BAN_DANG.tep))?.json());
    expect(tep).toMatchObject({ "mau-het": ["do"], "dieu-khoan": { baoLoiNgay: 10, demo: false } });
  });
});

describe("món và ảnh", () => {
  const monGoc = async (slug = "can-nha-nho") =>
    ((await goi("GET", "/api/danh-muc")).than as DanhMuc).mon.find((m) => m.slug === slug)!.goc;
  const luuMon = async (x: Partial<MotMonSua>, slug = "can-nha-nho") => {
    const { noiDung, lan } = (await goi("GET", "/api/tep/mon-sua")).than;
    return goi("PUT", "/api/tep/mon-sua", {
      noiDung: { ...(noiDung as object), [slug]: { ...(await monGoc(slug)), ...x } },
      lan,
    });
  };
  const guiAnh = async (than: Uint8Array<ArrayBuffer>, ma?: string) => {
    const duong = `/api/anh/${ma ?? (await maAnh(than.buffer))}`;
    return { duong, r: await xuLyApi(new Request(GOC + duong, { method: "PUT", body: than }), env) };
  };
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]);

  it("món lấy từ repo lưu lại được ngay, không phải sửa gì cho hợp lệ", async () => {
    for (const { slug } of ((await goi("GET", "/api/danh-muc")).than as DanhMuc).mon)
      expect(await luuMon({}, slug)).toMatchObject({ ma: 200 });
  });

  it("sửa giá và tên thì mục Giá đặt nhóm thấy ngay, giá lẻ thấp hơn giá nhóm thì báo đúng ô", async () => {
    const { noiDung } = (await goi("GET", "/api/tep/gia-nhom")).than as { noiDung: { gia: object } };
    const gia = { ...noiDung, gia: { ...noiDung.gia, "can-nha-nho": [110000, null, null, null] } };
    await goi("PUT", "/api/tep/gia-nhom", { noiDung: gia, lan: 0 });
    expect(await luuMon({ gia: 100000 })).toMatchObject({ ma: 422, than: { loi: [{ o: "can-nha-nho.gia" }] } });
    const vi = { ...(await monGoc()).vi, ten: "Nhà mái dốc" };
    expect((await luuMon({ gia: 115000, vi })).ma).toBe(200);
    const nhom = ((await goi("GET", "/api/danh-muc")).than as DanhMuc).nhom;
    expect(nhom).toContainEqual({ slug: "can-nha-nho", ten: "Nhà mái dốc", gia: 115000 });
    const caoHon = { ...gia, gia: { ...gia.gia, "can-nha-nho": [118000, null, null, null] } };
    expect(await goi("PUT", "/api/tep/gia-nhom", { noiDung: caoHon, lan: 1 })).toMatchObject({ ma: 422 });
  });

  it("gửi ảnh rồi xem lại đúng ảnh đó, chỉ nhận JPEG còn nguyên", async () => {
    const { duong, r } = await guiAnh(jpeg);
    expect(r.status).toBe(200);
    const xem = await xuLyApi(new Request(GOC + duong), env);
    expect(xem.headers.get("content-type")).toBe("image/jpeg");
    expect(new Uint8Array(await xem.arrayBuffer())).toEqual(jpeg);
    expect((await guiAnh(new TextEncoder().encode("<svg onload=alert(1)>"))).r.status).toBe(415);
    expect((await guiAnh(jpeg, "0".repeat(16))).r.status).toBe(400);
    const nang = new Uint8Array(4 * 1024 * 1024 + 1);
    nang.set(jpeg);
    expect((await guiAnh(nang)).r.status).toBe(413);
    expect((await goi("GET", `/api/anh/${"0".repeat(16)}`)).ma).toBe(404);
  });

  it("bản đưa lên mà kho thiếu ảnh thì dừng, đủ ảnh thì lên", async () => {
    const anh = new Uint8Array([...jpeg, 9]);
    await luuMon({ anh: { cam: [await maAnh(anh.buffer)] } });
    const thieu = await goi("POST", "/api/dua-len-web");
    expect(thieu).toMatchObject({ ma: 422, than: { loi: [{ chu: expect.stringContaining("can-nha-nho-cam-1") }] } });
    await guiAnh(anh);
    expect((await goi("POST", "/api/dua-len-web")).ma).toBe(200);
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

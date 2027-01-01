import { mkdtemp, mkdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { layNoiDung } from "../../scripts/lay-noi-dung";

const cuaHang = {
  lienHe: { zalo: "https://zalo.me/0901234567", messenger: null, instagram: null, telegram: null },
  nguoiBan: { ten: null, diaChi: null, maSoThue: null },
};
const ban = { ban: 3, luc: "2027-01-02T01:00:00.000Z", tep: { "cua-hang": cuaHang } };
const tren = { WORKERS_CI: "1", CLOUDFLARE_ACCOUNT_ID: "tk", CLOUDFLARE_API_TOKEN: "khoa", SITE_URL: "https://a.vn/" };

let goc: string;
const tai = vi.fn<typeof fetch>();
const nhac = vi.fn<(chu: string) => void>();
const doc = async (tep: string) => JSON.parse(await readFile(join(goc, tep), "utf8")) as unknown;
const chay = (env: Record<string, string | undefined>, batBuoc = false) => layNoiDung({ env, goc, tai, nhac, batBuoc });

beforeEach(async () => {
  goc = await mkdtemp(join(tmpdir(), "noi-dung-"));
  await Promise.all(["src/content", "public"].map((d) => mkdir(join(goc, d), { recursive: true })));
  tai.mockReset();
  nhac.mockReset();
});
afterEach(() => rm(goc, { recursive: true }));

describe("lấy nội dung từ trang quản trị trước khi build", () => {
  it("trên Cloudflare: chép đè tệp đã sửa, ghi số bản vào phien-ban.json", async () => {
    tai.mockResolvedValue(Response.json(ban));
    await chay(tren);
    expect(tai.mock.calls[0]![0]).toBe(
      "https://api.cloudflare.com/client/v4/accounts/tk/r2/buckets/rieng-3d-noi-dung/objects/ban-dang.json",
    );
    expect(tai.mock.calls[0]![1]).toMatchObject({ headers: { authorization: "Bearer khoa" } });
    expect(await doc("src/content/cua-hang.json")).toEqual(cuaHang);
    expect(await doc("public/phien-ban.json")).toEqual({ ban: 3, luc: ban.luc, diaChi: "https://a.vn" });
  });

  it("trên máy đang sửa code: không tải, không đụng vào content/", async () => {
    await chay({ ...tren, WORKERS_CI: undefined });
    expect(tai).not.toHaveBeenCalled();
    expect(await doc("public/phien-ban.json")).toEqual({ ban: 0, luc: null, diaChi: "https://a.vn" });
    await expect(doc("src/content/cua-hang.json")).rejects.toThrow();
  });

  it("chưa đưa bản nào lên, thiếu khóa hoặc tải lỗi: dùng nội dung trong repo và nhắc", async () => {
    tai.mockResolvedValueOnce(new Response("", { status: 404 })).mockRejectedValueOnce(new Error("mất mạng"));
    for (const env of [tren, tren, { WORKERS_CI: "1" }]) await chay(env);
    expect(nhac).toHaveBeenCalledTimes(3);
    expect(nhac.mock.calls.flat().join()).not.toContain("khoa");
    expect(await doc("public/phien-ban.json")).toEqual({ ban: 0, luc: null, diaChi: null });
  });

  it("khi đã bắt buộc thì không lấy được là dừng build, để web không lùi về bản cũ", async () => {
    tai.mockResolvedValue(new Response("", { status: 404 }));
    await expect(chay(tren, true)).rejects.toThrow("404");
    await expect(chay({ WORKERS_CI: "1" }, true)).rejects.toThrow("CLOUDFLARE_API_TOKEN");
  });

  it("bản tải về sai dạng hoặc có tên tệp lạ thì luôn dừng, không ghi gì", async () => {
    tai.mockResolvedValue(Response.json({ ...ban, tep: { "../../package": {} } }));
    await expect(chay(tren)).rejects.toThrow();
    await expect(doc("public/phien-ban.json")).rejects.toThrow();
  });
});

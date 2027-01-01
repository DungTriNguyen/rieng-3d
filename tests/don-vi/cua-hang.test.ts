import { describe, expect, it } from "vitest";
import { cuaHangSchema } from "@/domain/cua-hang";
import { dienSan, kenhHien, linkNhan, type LinkKenh } from "@/domain/kenh";
import cuaHang from "@/content/cua-hang.json";

const trong: LinkKenh = { zalo: null, messenger: null, instagram: null, telegram: null };
const nhan = (doi: { lienHe?: object; nguoiBan?: object }) =>
  cuaHangSchema.safeParse({
    lienHe: { ...trong, ...doi.lienHe },
    nguoiBan: { ten: null, diaChi: null, maSoThue: null, ...doi.nguoiBan },
  }).success;

describe("link liên hệ", () => {
  it("chưa có gì thì để trống, có thì phải đúng kênh và là https", () => {
    expect(nhan({})).toBe(true);
    expect(nhan({ lienHe: { zalo: "https://zalo.me/0900000000" } })).toBe(true);
    expect(nhan({ lienHe: { telegram: "https://t.me/shop" } })).toBe(true);
    for (const sai of [
      "0900000000",
      "",
      "http://zalo.me/09",
      "https://t.me/shop",
      "https://zalo.me.la/1",
      "javascript:1",
    ])
      expect(nhan({ lienHe: { zalo: sai } }), sai).toBe(false);
  });

  it("chưa có link nào thì hiện đủ bốn kênh, có rồi thì chỉ hiện kênh nhắn được", () => {
    expect(kenhHien(trong)).toEqual(["zalo", "messenger", "instagram", "telegram"]);
    expect(kenhHien({ ...trong, telegram: "https://t.me/a", zalo: "https://zalo.me/1" })).toEqual(["zalo", "telegram"]);
  });

  it("Messenger và Telegram điền sẵn lời nhắn, Zalo và Instagram thì khách dán, tin dài thì kênh nào cũng dán", () => {
    expect(linkNhan("telegram", "https://t.me/a", "Chào & hỏi")).toBe(
      "https://t.me/a?text=Ch%C3%A0o%20%26%20h%E1%BB%8Fi",
    );
    expect(linkNhan("messenger", "https://m.me/a?ref=web", "x")).toBe("https://m.me/a?ref=web&text=x");
    expect(linkNhan("zalo", "https://zalo.me/1", "x")).toBe("https://zalo.me/1");
    expect(linkNhan("telegram", "https://t.me/a", "x".repeat(3000))).toBe("https://t.me/a");
    expect([dienSan("messenger", "x"), dienSan("instagram", "x")]).toEqual([true, false]);
  });
});

describe("người bán", () => {
  it("mã số thuế 10 số, 12 số hoặc 10 số kèm 3 số chi nhánh", () => {
    for (const dung of ["0123456789", "012345678901", "0123456789-001"])
      expect(nhan({ nguoiBan: { maSoThue: dung } }), dung).toBe(true);
    for (const sai of ["", "123", "01234567890", "0123456789001", "MST 0123456789"])
      expect(nhan({ nguoiBan: { maSoThue: sai } }), sai).toBe(false);
  });

  it("ô trống phải ghi null, không ghi chuỗi rỗng, và tệp đang dùng hợp lệ", () => {
    expect(nhan({ nguoiBan: { ten: " " } })).toBe(false);
    expect(cuaHangSchema.safeParse(cuaHang).success).toBe(true);
  });
});

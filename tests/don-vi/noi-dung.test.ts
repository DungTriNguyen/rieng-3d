import { describe, expect, it } from "vitest";
import { banDangSchema } from "@/domain/ban-dang";
import { DS_TEP_SUA } from "@/domain/tep-sua";
import { kiemNoiDung } from "@/data";
import { TEP_GOC } from "@/data/tep";

const cuaHang = {
  lienHe: { zalo: "https://zalo.me/0901234567", messenger: null, instagram: null, telegram: null },
  nguoiBan: { ten: null, diaChi: null, maSoThue: null },
};

describe("nội dung sửa từ trang quản trị", () => {
  it("nội dung trong repo và bản đã thay một tệp đều qua bộ kiểm của cả hai ngôn ngữ", () => {
    expect(() => kiemNoiDung({})).not.toThrow();
    expect(() => kiemNoiDung({ "cua-hang": cuaHang })).not.toThrow();
  });

  it("thay bằng tệp sai thì dừng", () => {
    expect(() => kiemNoiDung({ "cua-hang": { ...cuaHang, lienHe: {} } })).toThrow();
  });

  it("tệp được sửa đều có bản gốc trong repo", () => {
    for (const t of DS_TEP_SUA) expect(TEP_GOC).toHaveProperty([t]);
  });
});

describe("bản đã đưa lên web", () => {
  const ban = { ban: 3, luc: "2027-01-02T01:00:00.000Z", tep: { "cua-hang": cuaHang } };

  it("nhận bản có số, có giờ", () => {
    expect(banDangSchema.parse(ban)).toEqual(ban);
    expect(banDangSchema.safeParse({ ...ban, ban: 0 }).success).toBe(false);
  });

  it("tên tệp ngoài danh sách thì từ chối, để không ghi đè được tệp khác", () => {
    for (const la of ["../../package", "anh", "en/mon", "__proto__x"])
      expect(banDangSchema.safeParse({ ...ban, tep: { [la]: {} } }).success, la).toBe(false);
  });
});

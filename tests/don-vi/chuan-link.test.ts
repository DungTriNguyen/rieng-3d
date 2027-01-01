import { describe, expect, it } from "vitest";
import { cuaHangSchema } from "@/domain/cua-hang";
import { chuanLink } from "@/domain/chuan-link";
import { DS_KENH, type Kenh } from "@/domain/kenh";

describe("gõ số điện thoại hoặc tên tài khoản thì tự ra link", () => {
  it.each<[Kenh, string, string | null]>([
    ["zalo", "0901 234 567", "https://zalo.me/0901234567"],
    ["zalo", "+84 901.234.567", "https://zalo.me/0901234567"],
    ["zalo", "84901234567", "https://zalo.me/0901234567"],
    ["zalo", "zalo.me/0901234567", "https://zalo.me/0901234567"],
    ["zalo", "http://zalo.me/0901234567", "https://zalo.me/0901234567"],
    ["messenger", "@shop.in", "https://m.me/shop.in"],
    ["instagram", "shop_in", "https://www.instagram.com/shop_in"],
    ["instagram", " https://www.instagram.com/shop_in/ ", "https://www.instagram.com/shop_in/"],
    ["telegram", "@shopin", "https://t.me/shopin"],
    ["telegram", "t.me/shopin", "https://t.me/shopin"],
    ["zalo", "   ", null],
  ])("%s: %j", (k, go, ra) => expect(chuanLink(k, go)).toBe(ra));

  it("không đoán được thì giữ nguyên chữ đã gõ, để bộ kiểm báo lỗi", () => {
    expect(chuanLink("zalo", "nhắn mình nhé")).toBe("nhắn mình nhé");
    expect(chuanLink("telegram", "javascript:alert(1)")).toBe("javascript:alert(1)");
  });

  it("link tự ra thì qua được bộ kiểm", () => {
    const go = { zalo: "0901234567", messenger: "shop", instagram: "@shop", telegram: "shop" };
    const lienHe = Object.fromEntries(DS_KENH.map((k) => [k, chuanLink(k, go[k])]));
    expect(cuaHangSchema.safeParse({ lienHe, nguoiBan: { ten: null, diaChi: null, maSoThue: null } }).success).toBe(
      true,
    );
  });
});

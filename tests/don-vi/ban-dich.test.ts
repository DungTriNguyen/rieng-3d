import { describe, expect, it } from "vitest";
import { getKho } from "@/data";
import { ghepBanDich } from "@/data/ban-dich";
import { TEN_KIEU } from "@/domain/tin-nhan";
import { chuVi } from "@/shared/config/chu-giao-dien";
import { chuEn } from "@/shared/config/chu-giao-dien.en";
import { chuTrangEn } from "@/shared/config/chu-trang.en";
import { chuTrangTin, DS_TRANG } from "@/shared/config/trang-thong-tin";

const VIET = /[ăâđêôơưĂÂĐÊÔƠƯ\u1ea0-\u1ef9ĩũĨŨ]/;
/** Mọi chuỗi trong một khối, hàm thì gọi thử với tham số bất kỳ. */
function cacChu(x: unknown, bo: RegExp, noi = ""): [string, string][] {
  if (bo.test(noi)) return [];
  if (typeof x === "string") return [[noi, x]];
  if (typeof x === "function") return cacChu((x as (...a: unknown[]) => unknown)("2", "3", "4"), bo, noi);
  if (x && typeof x === "object") return Object.entries(x).flatMap(([k, y]) => cacChu(y, bo, `${noi}.${k}`));
  return [];
}

describe("ghép bản dịch", () => {
  const goc = [
    { slug: "hop", ten: "Hộp đựng đồ", gia: 5, moTa: ["Một câu đã dịch", "Hai câu đã dịch"], khac: { goiY: "Nhà Ổi" } },
  ];
  const ghep = (dich: Record<string, unknown>) => ghepBanDich("món", goc, dich, "slug");
  it("chỉ thay phần chữ, giá giữ theo bản gốc", () => {
    expect(ghep({ hop: { ten: "Box", moTa: ["One", "Two"] } })).toEqual([
      { slug: "hop", ten: "Box", gia: 5, moTa: ["One", "Two"], khac: { goiY: "Nhà Ổi" } },
    ]);
  });
  it("thiếu câu, lệch số mục, thừa trường hoặc thừa món thì dừng", () => {
    expect(() => ghep({ hop: { ten: "Box" } })).toThrow(/Thiếu bản tiếng Anh.*moTa\[1\]/);
    expect(() => ghep({})).toThrow(/món hop\.ten/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One"] } })).toThrow(/lệch/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One", "Two"], mau: "Red" } })).toThrow(/thừa/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One", "Two"] }, la: {} })).toThrow(/không còn trong bản gốc: la/);
  });
});

describe("bản tiếng Anh đang dùng", () => {
  it("giá, số ngày, vùng khắc và thứ tự món giống bản tiếng Việt", async () => {
    const gon = async (nn: "vi" | "en") =>
      (await getKho(nn).dsMon()).map((m) => [m.slug, m.ma, m.gia, m.giaTu, m.soNgay, m.khac.rongMm, m.demo]);
    expect(await gon("en")).toEqual(await gon("vi"));
  });
  it("không sót chữ tiếng Việt, trừ tên riêng, câu chúc và mẫu của tác giả", async () => {
    const k = getKho("en");
    const nd = {
      mon: await k.dsMon(),
      dip: await k.dsDip(),
      hoi: await k.hoiDap(),
      chinhSach: await k.dsChinhSach(),
      nguonAnh: await k.nguonAnh(),
    };
    // Bài gợi ý nêu ví dụ tên và giải nghĩa câu chúc tiếng Việt, câu chúc đặt trong ngoặc kép.
    const sot = cacChu(nd, /\.(goiY$|cau$|tacGia|thietKe|nguoiChup)/)
      .map(([, x]) => x.replace(/"[^"]*"|Nhà họ Trần/g, ""))
      .filter((x) => VIET.test(x));
    expect(sot).toEqual([]);
  });
  it("chữ giao diện không sót tiếng Việt, trừ tên nút đổi sang tiếng Việt", () => {
    const tin = Object.fromEntries(DS_TRANG.map((t) => [t, chuTrangTin(t, "en")]));
    for (const x of [chuEn, chuTrangEn, tin])
      expect(cacChu(x, /doiNgonNgu/).filter(([, c]) => VIET.test(c))).toEqual([]);
  });
  it("tên kiểu khắc trong lời nhắn giống tên trên trang", () => {
    for (const k of ["chim", "noi", "dung-khoi"] as const) {
      expect(chuVi.kieuKhac[k].ten).toBe(TEN_KIEU.vi[k]);
      expect(chuEn.kieuKhac[k].ten).toBe(TEN_KIEU.en[k]);
    }
  });
});

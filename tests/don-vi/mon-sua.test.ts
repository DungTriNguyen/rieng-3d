import { describe, expect, it } from "vitest";
import giaNhom from "@/content/gia-nhom.json";
import monEn from "@/content/en/mon.json";
import mon from "@/content/mon.json";
import { dsAnhThat, loiMonSua, monSuaSchema, type MonSua, type MotMonSua } from "@/domain/mon-sua";
import { chuMonSchema, coLoaiAnh, type Mon } from "@/domain/mon";
import { kiemNoiDung, taoKho } from "@/data";
import { duLieuTho, TEP_GOC } from "@/data/tep";
import type { NgonNgu } from "@/domain/ngon-ngu";

const nha = mon.find((m) => m.slug === "can-nha-nho")!;
const MA = "0123456789abcdef";
const MA2 = "fedcba9876543210";
/** Món như vừa mở ra rồi bấm lưu, chưa đổi gì. */
const goc: MotMonSua = {
  trangThai: "nhan-dat",
  gia: nha.gia,
  cong: {},
  soNgay: [1, 2],
  vi: chuMonSchema.parse(nha),
  en: chuMonSchema.parse(monEn["can-nha-nho"]),
  anh: {},
  that: false,
  ngayInThu: null,
  capNhat: "2027-01-02",
};
const sua = (x: Partial<MotMonSua>): MonSua => ({ "can-nha-nho": { ...goc, ...x } });
const loi = (x: object) => {
  const kq = monSuaSchema.safeParse(sua(x));
  return Object.fromEntries(
    (kq.error?.issues ?? []).map((i) => [i.path.join(".").replace("can-nha-nho.", ""), i.message]),
  );
};
const kho = (x: MonSua, nn: NgonNgu = "vi", thay: object = {}) => {
  const tam = { ma: "tam", rong: 1500, cao: 1200, co: [360, 1200], nen: "#ffffff" };
  const anh = { ...TEP_GOC.anh, ...Object.fromEntries(dsAnhThat(x).map(({ tep }) => [tep, tam])) };
  return taoKho(duLieuTho({ ...TEP_GOC, ...thay, "mon-sua": x, anh }, nn), nn);
};
const layNha = async (x: Partial<MotMonSua>, nn?: NgonNgu, thay?: object) =>
  (await kho(sua(x), nn, thay).mon("can-nha-nho"))!;

describe("sửa món từ trang quản trị", () => {
  it("lưu mà không đổi gì thì món vẫn y như trong repo", async () => {
    for (const nn of ["vi", "en"] as const) {
      const [truoc, sau] = await Promise.all([kho({}, nn).mon("can-nha-nho"), layNha({}, nn)]);
      expect({ ...sau, capNhat: "" }).toEqual({ ...truoc, capNhat: "" });
    }
  });

  it("giá, tiền cộng thêm, số ngày, chữ của từng ngôn ngữ lấy theo bản đã sửa", async () => {
    const x = { gia: 135000, cong: { noi: 25000 }, soNgay: [2, 4] as [number, number] };
    const vi = await layNha({ ...x, vi: { ...goc.vi, ten: "Nhà mái dốc" } });
    expect(vi).toMatchObject({ ten: "Nhà mái dốc", gia: 135000, soNgay: [2, 4], demo: true });
    expect(vi.kieu).toEqual([
      { id: "chim", cong: 0 },
      { id: "noi", cong: 25000 },
    ]);
    const en = await layNha({ ...x, vi: { ...goc.vi, ten: "Nhà mái dốc" } }, "en");
    expect(en).toMatchObject({ ten: "Little house", gia: 135000, kichThuoc: "6 cm tall, front 5 cm wide" });
  });

  it("món hay màu đã bỏ khỏi repo thì bỏ qua, không làm hỏng web", async () => {
    await expect(kho({ "mon-da-bo": goc }).dsMon()).resolves.toHaveLength(mon.length);
    const m = await layNha({ that: true, ngayInThu: "2027-01-01", anh: { "mau-da-bo": [MA] } });
    expect(m.demo).toBe(true);
  });
});

describe("ẩn món", () => {
  it("bỏ khỏi mọi danh sách nhưng trang của món vẫn còn", async () => {
    const k = kho(sua({ trangThai: "an" }));
    expect((await k.dsMon()).map((m) => m.slug)).not.toContain("can-nha-nho");
    expect((await k.dsTrangMon()).map((m) => m.slug)).toContain("can-nha-nho");
    expect((await k.monCuaDip("ban-lam-viec")).map((m) => m.slug)).not.toContain("can-nha-nho");
    expect((await k.mon("can-nha-nho"))?.trangThai).toBe("an");
  });

  it("không cho ẩn hết món đặt nhóm, vì trang Đặt nhóm sẽ trống", () => {
    const nhom = mon.filter((m) => m.datNhom);
    const het: MonSua = Object.fromEntries(
      nhom.map((m) => {
        const en = chuMonSchema.parse(monEn[m.slug as keyof typeof monEn]);
        return [m.slug, { ...goc, gia: m.gia, vi: chuMonSchema.parse(m), en, trangThai: "an" }];
      }),
    );
    expect(loiMonSua(het, mon as unknown as Mon[], giaNhom).map((l) => l.o)).toEqual(
      nhom.map((m) => `${m.slug}.trangThai`),
    );
    expect(() => kho(het)).toThrow(/đặt nhóm/);
    const con = Object.fromEntries(Object.entries(het).slice(1));
    expect(loiMonSua(con, mon as unknown as Mon[], giaNhom)).toEqual([]);
  });
});

describe("ảnh chụp theo từng màu", () => {
  it("món còn là mẫu: màu có ảnh thật thì dùng, màu chưa có vẫn là ảnh minh họa", async () => {
    const { anh, demo } = await layNha({ anh: { do: [MA] } });
    expect(demo).toBe(true);
    expect(anh).toHaveLength(1);
    const theo = Object.fromEntries(anh[0]!.theoMau!.map((a) => [a.mau, a]));
    expect(theo.do).toMatchObject({ tep: "can-nha-nho-do-1", loai: "that", lech: [] });
    expect(theo.do!.ta).toBe("Căn nhà nhỏ in 3D màu đỏ, ảnh chụp món shop đã in");
    expect(theo.cam).toMatchObject({ tep: "can-nha-nho-1-cam", loai: "tam", cho: ["cam"], lech: [] });
    expect(coLoaiAnh(anh, ["tam"])).toBe(true);
  });

  it("món đã in thử: bỏ hết ảnh minh họa, màu chưa chụp thì ghi rõ ảnh là màu khác", async () => {
    const { anh, demo } = await layNha({ that: true, ngayInThu: "2027-01-01", anh: { cam: [MA, MA2], den: [MA2] } });
    expect(demo).toBe(false);
    expect(coLoaiAnh(anh, ["tam", "hinh-ve"])).toBe(false);
    expect(anh).toHaveLength(2);
    const [cam, den] = anh[0]!.theoMau!;
    expect(cam).toMatchObject({ mau: "cam", tenMau: "Cam" });
    expect(cam!.cho).toEqual(expect.arrayContaining(["cam", "do"]));
    expect(cam!.lech).not.toContain("cam");
    expect([...cam!.cho, ...den!.cho].sort()).toEqual([...nha.mau].sort());
    expect([...cam!.lech, ...den!.lech].sort()).toEqual(["do", "trang", "xanh-la"]);
    expect(anh[1]!.theoMau).toHaveLength(1);
    expect(anh[1]!.ta).toContain("góc 2");
  });

  it("màu hết nhựa: ảnh theo màu món sẽ in ra, không theo màu khách chọn", async () => {
    const that = { that: true, ngayInThu: "2027-01-01" };
    const { anh } = await layNha({ ...that, anh: { cam: [MA], do: [MA2] } }, "vi", { "mau-het": ["cam"] });
    expect(anh[0]!.theoMau!.find((a) => a.mau === "do")!.cho).toContain("do");
    expect(anh[0]!.theoMau!.find((a) => a.mau === "cam")!.lech).not.toContain("cam");
  });

  it("tên ảnh có tên món, tên màu và số thứ tự", () => {
    expect(dsAnhThat(sua({ anh: { cam: [MA], den: [MA2] } }))).toEqual([
      { tep: "can-nha-nho-cam-1", ma: MA },
      { tep: "can-nha-nho-den-1", ma: MA2 },
    ]);
  });

  it("trang quản trị kiểm được bản nháp dù ảnh mới chưa cắt cỡ", () => {
    const x = sua({ that: true, ngayInThu: "2027-01-01", anh: { cam: [MA] } });
    expect(() => kiemNoiDung({ "mon-sua": x })).not.toThrow();
  });
});

describe("báo lỗi ở đúng ô", () => {
  it("số, chữ ngắn quá, hai ngôn ngữ lệch nhau", () => {
    expect(loi({})).toEqual({});
    expect(loi({ gia: 120 }).gia).toMatch(/đủ số đồng/);
    expect(loi({ soNgay: [5, 2] })["soNgay.1"]).toMatch(/nhanh nhất/);
    expect(loi({ vi: { ...goc.vi, cauTa: "Ngắn" } })["vi.cauTa"]).toMatch(/ít nhất 20 ký tự/);
    expect(loi({ vi: { ...goc.vi, seo: { ...goc.vi.seo, tieuDe: "a".repeat(71) } } })["vi.seo.tieuDe"]).toMatch(/70/);
    expect(loi({ en: { ...goc.en, luuY: goc.en.luuY.slice(1) } })["en.luuY"]).toMatch(/3 đoạn, tiếng Anh có 2/);
    expect(loi({ en: { ...goc.en, cauTa: goc.vi.cauTa } })["en.cauTa"]).toMatch(/tiếng Anh/);
  });
  it("món đã in thử phải có ảnh thật và ngày in thử", () => {
    expect(Object.keys(loi({ that: true }))).toEqual(["ngayInThu", "that"]);
    expect(loi({ that: true, ngayInThu: "2027-01-01", anh: { cam: [MA] } })).toEqual({});
  });
  it("giá lẻ không được thấp hơn giá đặt nhóm đang có", () => {
    const nhom = { moc: [10, 30], gia: { "can-nha-nho": [110000, 100000] } };
    expect(loiMonSua(sua({ gia: 105000 }), mon as unknown as Mon[], nhom)).toEqual([
      { o: "can-nha-nho.gia", chu: expect.stringMatching(/từ 10 cái đang là 110\.000/) as string },
    ]);
    expect(loiMonSua(sua({}), mon as unknown as Mon[], nhom)).toEqual([]);
  });
});

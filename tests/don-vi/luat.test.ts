import { describe, expect, it } from "vitest";
import { chonPhong, chuanHoa, kyTuKhongKhacDuoc, xemVua, xetChu } from "@/domain/chu-khac";
import { dinhDangTien, donGia, hienSoNgay, kepSoLuong, tamTinh } from "@/domain/gia";
import { cauLich, conBaoNhieuNgay, ngayGon, trangThaiDip, xepDip } from "@/domain/lich";
import { docThamSo, thamSo } from "@/domain/lien-ket";
import { maDoiChieu } from "@/domain/ma-doi-chieu";
import { soanTinDat, soanTinRieng } from "@/domain/tin-nhan";

const mon = {
  ma: "P6-01",
  ten: "Bảng tên để bàn",
  gia: 180000,
  giaTu: false,
  kieu: [
    { id: "noi" as const, cong: 0 },
    { id: "chim" as const, cong: 20000 },
  ],
  mau: [{ id: "nau-go" }, { id: "den-mo" }],
};
const chon = { chu: "Nguyễn Quỳnh", kieu: "chim" as const, mau: "nau-go", soLuong: 2 };

describe("chữ cần khắc", () => {
  it("coi hai cách gõ dấu là một tên", () => {
    const roi = "Nguye\u0302\u0303n  Quy\u0300nh ";
    expect(chuanHoa(roi)).toBe("Nguyễn Quỳnh".replace("ỳ", "ỳ"));
    expect(chuanHoa(roi)).toBe(chuanHoa("Nguyễn Quỳnh"));
  });
  it("nhận tên có dấu, chặn biểu tượng cảm xúc và chữ không có trong phông", () => {
    expect(kyTuKhongKhacDuoc("Phượng & Trưởng An, 8/3!")).toEqual([]);
    expect(kyTuKhongKhacDuoc("An ❤ 名")).toEqual(["❤", "名"]);
  });
  it("tính quá dài theo bề rộng thật, không theo số ký tự", () => {
    const vung = { rongMm: 140, caoMm: 22, capToiThieuMm: 15 };
    expect(xemVua({ rongEm: 3, hoaEm: 0.7 }, vung)).toMatchObject({ vua: true, hoaMm: 22 });
    const dai = xemVua({ rongEm: 8, hoaEm: 0.7 }, vung);
    expect(dai.vua).toBe(false);
    expect(dai.hoaMm).toBeCloseTo(12.25);
    expect(xetChu("Tên rất dài", dai)).toEqual({ loai: "qua-dai" });
  });
  it("tên dài thì đổi sang phông nhỏ, dài nữa mới báo quá dài", () => {
    const tinh = (rongEm: number) => (p: "lon" | "nho") =>
      xemVua({ rongEm, hoaEm: 0.7 }, { rongMm: 140, caoMm: 22, capToiThieuMm: p === "lon" ? 15 : 7 });
    expect(chonPhong(["lon", "nho"], tinh(4)).phong).toBe("lon");
    expect(chonPhong(["lon", "nho"], tinh(9))).toMatchObject({ phong: "nho", vua: { vua: true } });
    expect(chonPhong(["lon", "nho"], tinh(20))).toMatchObject({ phong: "nho", vua: { vua: false } });
  });
  it("chữ trống thì không báo lỗi", () => {
    const v = xemVua({ rongEm: 0, hoaEm: 0.7 }, { rongMm: 1, caoMm: 1, capToiThieuMm: 1 });
    expect(xetChu("", v)).toBeNull();
  });
});

describe("giá", () => {
  it("định dạng tiền kiểu Việt Nam", () => {
    expect(dinhDangTien(49000, "vi")).toBe("49.000đ");
    expect(dinhDangTien(1340000, "vi")).toBe("1.340.000đ");
  });
  it("cộng tiền theo kiểu khắc và số lượng", () => {
    expect(donGia(mon, "chim")).toBe(200000);
    expect(tamTinh(mon, chon)).toBe(400000);
  });
  it("giữ số lượng trong khoảng hợp lệ", () => {
    expect([0, -3, 2.9, 500, Number.NaN].map(kepSoLuong)).toEqual([1, 1, 2, 99, 1]);
  });
  it("ghi số ngày làm", () => {
    expect(hienSoNgay([2, 4], "vi")).toBe("2 đến 4 ngày");
    expect(hienSoNgay([3, 3], "vi")).toBe("3 ngày");
  });
});

describe("mã đối chiếu", () => {
  it("cùng lựa chọn thì cùng mã, đổi một dấu là đổi mã", () => {
    const a = maDoiChieu("P6-01", chon);
    expect(a).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}$/);
    expect(maDoiChieu("P6-01", { ...chon, chu: " Nguyễn  Quỳnh" })).toBe(a);
    expect(maDoiChieu("P6-01", { ...chon, chu: "Nguyễn Quynh" })).not.toBe(a);
    expect(maDoiChieu("P6-02", chon)).not.toBe(a);
  });
  it("ít trùng: 500 tên khác nhau trùng không quá vài lần", () => {
    const ds = Array.from({ length: 500 }, (_, i) => maDoiChieu("P6-01", { ...chon, chu: `Tên ${i}` }));
    expect(new Set(ds).size).toBeGreaterThan(490);
  });
});

describe("lịch theo giờ Việt Nam", () => {
  const d = { ngayLe: "2027-03-08", moTu: "2027-01-10", hanDat: "2027-02-26" };
  const luc = (s: string) => Date.parse(s);
  it("đổi ngày đúng lúc nửa đêm ở Việt Nam", () => {
    expect(conBaoNhieuNgay("2027-03-08", luc("2027-03-07T16:59:00Z"))).toBe(1);
    expect(conBaoNhieuNgay("2027-03-08", luc("2027-03-07T17:00:00Z"))).toBe(0);
  });
  it("đi qua đủ các trạng thái", () => {
    expect(trangThaiDip(d, luc("2027-01-01T05:00:00Z"))).toBe("chua-mo");
    expect(trangThaiDip(d, luc("2027-02-26T05:00:00Z"))).toBe("dang-nhan");
    expect(trangThaiDip(d, luc("2027-02-27T05:00:00Z"))).toBe("het-han");
    expect(trangThaiDip(d, luc("2027-03-08T05:00:00Z"))).toBe("het-han");
    expect(trangThaiDip(d, luc("2027-03-09T05:00:00Z"))).toBe("da-qua");
    expect(trangThaiDip({}, 0)).toBe("quanh-nam");
  });
  it("viết câu cho khách", () => {
    expect(ngayGon("2027-03-08", "vi")).toBe("8/3");
    expect(cauLich(d, luc("2027-02-20T05:00:00Z"), "vi")).toBe("Còn 16 ngày, nhắn trước 26/2");
    expect(cauLich({}, 0, "vi")).toBeNull();
  });
  it("xếp dịp đang nhận và gần ngày lên trước, dịp đã qua xuống cuối", () => {
    const ds = [
      { ten: "tân gia", thuTu: 1 },
      { ten: "8/3", thuTu: 2, ...d },
      { ten: "tết", thuTu: 3, ngayLe: "2027-02-06", moTu: "2026-12-20", hanDat: "2027-01-25" },
    ];
    expect(xepDip(ds, luc("2027-01-15T05:00:00Z")).map((x) => x.ten)).toEqual(["tết", "8/3", "tân gia"]);
    expect(xepDip(ds, luc("2027-02-10T05:00:00Z")).map((x) => x.ten)).toEqual(["8/3", "tân gia", "tết"]);
  });
});

describe("link thiết kế và lời nhắn", () => {
  it("ghi rồi đọc lại ra đúng lựa chọn", () => {
    expect(docThamSo(`?${thamSo(chon)}`, mon)).toEqual({ coTen: true, coMau: true, chon });
  });
  it("bỏ giá trị lạ trên link", () => {
    const { chon: c } = docThamSo(`?ten=${"a".repeat(500)}&kieu=la&mau=<script>&sl=-9`, mon);
    expect(c).toMatchObject({ kieu: "noi", mau: "nau-go", soLuong: 1 });
    expect(c.chu).toHaveLength(40);
  });
  it("lời nhắn có đủ món, chữ, giá, mã và link", () => {
    const tin = soanTinDat(mon, "Nâu gỗ", chon, "https://vi.du/xem/bang-ten-de-ban?ten=A", "vi");
    for (const s of [
      "Bảng tên để bàn (P6-01)",
      "Nguyễn Quỳnh",
      "Khắc chìm",
      "400.000đ",
      maDoiChieu("P6-01", chon),
      "https://vi.du/xem/",
    ])
      expect(tin).toContain(s);
  });
});

describe("lời nhắn làm riêng", () => {
  const trong = { mon: "", chu: "", co: "", soLuong: "", ngay: "", coSan: "chua-co" as const };
  it("chỉ ghi ô khách đã điền, ngày viết kiểu Việt Nam", () => {
    const tin = soanTinRieng(
      { ...trong, mon: "Kệ sách nhỏ", chu: "  Nhà  An ", ngay: "2027-03-08", coSan: "anh" },
      "vi",
    );
    expect(tin).toContain("Món: Kệ sách nhỏ\nChữ cần in: Nhà An\nCần trước ngày: 8/3/2027");
    expect(tin).not.toContain("Cỡ chừng");
    expect(tin).toContain("gửi ảnh mẫu bên dưới");
  });
  it("để trống hết vẫn ra câu gửi được", () => {
    expect(soanTinRieng(trong, "vi")).toBe(
      "Chào shop, mình muốn làm riêng một món.\n\nMình chưa có hình, nhờ shop gợi ý.",
    );
  });
  it("chưa chọn có sẵn gì thì không hứa gửi ảnh thay khách", () => {
    expect(soanTinRieng({ ...trong, mon: "Kệ sách nhỏ", coSan: null }, "vi")).toBe(
      "Chào shop, mình muốn làm riêng một món.\nMón: Kệ sách nhỏ",
    );
  });
});

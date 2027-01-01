import { describe, expect, it } from "vitest";
import { soanTinDanhSach } from "@/domain/danh-sach";
import { dinhDangTien, hienGia, hienSoNgay } from "@/domain/gia";
import { cauLich, ngayDu, ngayGon } from "@/domain/lich";
import { duongTheo, tachNgonNgu } from "@/domain/ngon-ngu";
import { soanTinDat, soanTinHoi } from "@/domain/tin-nhan";
import { soanTinRieng, type YeuCauRieng } from "@/domain/lam-rieng";

describe("địa chỉ theo ngôn ngữ", () => {
  it("tiếng Việt giữ nguyên, tiếng Anh thêm /en", () => {
    expect(duongTheo("vi", "/mon")).toBe("/mon");
    expect(duongTheo("en", "/")).toBe("/en");
    expect(duongTheo("en", "/mon/hop?ten=An#a")).toBe("/en/mon/hop?ten=An#a");
    expect(duongTheo("en", "/?ten=An")).toBe("/en?ten=An");
    expect(duongTheo("en", "#noi-dung")).toBe("#noi-dung");
    expect(duongTheo("en", "https://vi.du/a")).toBe("https://vi.du/a");
  });
  it("tách ngược lại đúng địa chỉ gốc", () => {
    for (const d of ["/", "/mon", "/mon/hop"])
      for (const nn of ["vi", "en"] as const) expect(tachNgonNgu(duongTheo(nn, d))).toEqual({ nn, duong: d });
    expect(tachNgonNgu("/enzo")).toEqual({ nn: "vi", duong: "/enzo" });
  });
});

describe("tiền, ngày bằng tiếng Anh", () => {
  it("ghi giá, số ngày, ngày tháng", () => {
    expect(dinhDangTien(1340000, "en")).toBe("1,340,000 VND");
    expect(hienGia({ gia: 55000, giaTu: true }, "en")).toBe("from 55,000 VND");
    expect(hienSoNgay([2, 4], "en")).toBe("2 to 4 days");
    expect(hienSoNgay([1, 1], "en")).toBe("1 day");
    expect(ngayGon("2027-03-08", "en")).toBe("8 March");
    expect(ngayDu("2027-03-08", "en")).toBe("8 March 2027");
  });
  it("viết câu lịch cho dịp", () => {
    const d = { ngayLe: "2027-03-08", moTu: "2027-01-10", hanDat: "2027-02-26" };
    const luc = (s: string) => Date.parse(`${s}T05:00:00Z`);
    expect(cauLich(d, luc("2027-01-01"), "en")).toBe("Orders open 10 January");
    expect(cauLich(d, luc("2027-02-20"), "en")).toBe("16 days left, message us before 26 February");
    expect(cauLich(d, luc("2027-03-07"), "en")).toBe("1 day left, orders are closed");
    expect(cauLich(d, luc("2027-03-08"), "en")).toBe("Today, orders are closed");
    expect(cauLich(d, luc("2027-03-10"), "en")).toBe("Over for this year");
  });
});

describe("lời nhắn bằng tiếng Anh", () => {
  const mon = {
    slug: "hop",
    ma: "P6-07",
    ten: "Jewellery box",
    gia: 240000,
    bac: [],
    giaTu: true,
    kieu: [{ id: "chim" as const, cong: 0 }],
    mau: [{ id: "den", ten: "Black" }],
  };
  const chon = { chu: "Nhà An", kieu: "chim" as const, mau: "den", soLuong: 2 };
  it("có món, mã, chữ, giá, và link mở đúng bản tiếng Anh", () => {
    expect(soanTinDat(mon, "Black", chon, "https://vi.du/en/xem/hop", "en")).toMatch(
      /Jewellery box \(P6-07\)\nText to print: Nhà An\nStyle: Engraved\. Colour: Black\. Quantity: 2\nEstimate: from 480,000 VND, delivery not included\nThe price depends on the text, please confirm the final price\.\nReference code: \w{4}\nPreview: https:\/\/vi\.du\/en\/xem\/hop/,
    );
    const ds = soanTinDanhSach([{ mon, chon, mau: "Black" }], "https://vi.du", "en");
    expect(ds).toContain("https://vi.du/en/xem/hop?ten=Nh%C3%A0+An");
    expect(ds).toContain("order 1 item:");
    expect(soanTinHoi(mon, "en")).toContain("Jewellery box (P6-07)");
  });
  it("không còn chữ tiếng Việt nào ngoài chữ khách gõ", () => {
    const y: YeuCauRieng = {
      mon: "Shelf",
      chu: "An",
      dai: "20",
      rong: "10",
      cao: "5",
      donVi: "cm",
      noiDe: "gan-nuoc",
      chiuLuc: "nhe",
      soLuong: "2",
      ngay: "2027-03-08",
      tamGia: "300,000 VND",
      coSan: "tep-3d",
    };
    for (const tin of [soanTinRieng(y, "en"), soanTinDat({ ...mon }, "Black", { ...chon, chu: "" }, "x", "en")])
      expect(tin).not.toMatch(/[À-ỹĐđ]/);
    expect(soanTinRieng(y, "en")).toContain("Needed by: 8 March 2027");
  });
});

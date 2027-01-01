import { describe, expect, it } from "vitest";
import { canVien, mauGanNhat } from "@/domain/mau";
import { khoaTen, maNhom, NHOM_TOI_DA, soanTinNhom, tachDanhSach, tenTrung, type DonNhom } from "@/domain/nhom";
import mau from "@/content/mau-nhua.json";
import brand from "../../brand/brand.json";

const ten = (s: string) => tachDanhSach(s).ten;
const theo = (id: string) => mau.find((m) => m.id === id)!;

describe("tách danh sách tên", () => {
  it("bốn dòng từng làm hỏng web mẫu: bỏ số, giữ đủ tên", () => {
    expect(ten("1. An\n2. Nguyễn Phượng Anh\n3. An\n4. Bình 😀")).toEqual(["An", "Nguyễn Phượng Anh", "An", "Bình 😀"]);
  });
  it("các kiểu đánh số hay gặp", () => {
    for (const s of ["1. An\n2. Bình", "1) An\n2) Bình", "1.An\r\n2.Bình", "1 - An\n2 - Bình", "- An\n• Bình"])
      expect(ten(s), s).toEqual(["An", "Bình"]);
  });
  it("dán từ Excel: cột số thứ tự bỏ, cột họ và tên ghép lại chứ không mất", () => {
    expect(ten("1\tNguyễn\tAn\n2\tTrần\tBình\n3\tLê\tChi")).toEqual(["Nguyễn An", "Trần Bình", "Lê Chi"]);
    expect(ten("  An  \n\n\n Bình\t")).toEqual(["An", "Bình"]);
  });
  it("bảng Excel có dòng tiêu đề: bỏ tiêu đề và số thứ tự", () => {
    expect(ten("STT\tHọ\tTên\n1\tNguyễn\tAn\n2\tTrần\tBình")).toEqual(["Nguyễn An", "Trần Bình"]);
    expect(ten("STT\tHọ và tên\n1\tNguyễn An")).toEqual(["Nguyễn An"]);
    expect(ten("STT\tTên\n2\tAn\n7\tBình")).toEqual(["An", "Bình"]);
    expect(ten("Họ và tên\nAn\nBình")).toEqual(["An", "Bình"]);
    expect(ten("Đội bóng\n1 An\n2 Bình")).toEqual(["Đội bóng", "An", "Bình"]);
  });
  it("tên giống tên cột thì không bỏ nhầm", () => {
    expect(ten("No\nTú")).toEqual(["No", "Tú"]);
    expect(ten("Tên")).toEqual(["Tên"]);
  });
  it("một dòng cách nhau bằng dấu phẩy", () => {
    expect(ten("An, Bình; Chi,")).toEqual(["An", "Bình", "Chi"]);
  });
  it("số là một phần của tên thì giữ", () => {
    expect(ten("28\n10A1\n7.5")).toEqual(["28", "10A1", "7.5"]);
    expect(ten("12 Lan\n30 Huệ")).toEqual(["12 Lan", "30 Huệ"]);
  });
  it("tên dài không bị cắt, quá số lượng thì đếm phần dư", () => {
    const dai = "Nguyễn Hoàng Phương Uyên Thảo Nguyên Trần Lê Bảo Ngọc";
    expect(ten(dai)).toEqual([dai]);
    const nhieu = tachDanhSach(Array.from({ length: NHOM_TOI_DA + 3 }, (_, i) => `Bạn số ${i}`).join("\n"));
    expect([nhieu.ten.length, nhieu.du]).toEqual([NHOM_TOI_DA, 3]);
  });
  it("báo tên trùng, không phân biệt hoa thường, khác dấu là khác tên", () => {
    expect(tenTrung(["An", "Bình", "AN", "Ân"])).toEqual([{ ten: "An", so: 2 }]);
  });
  const mon = {
    ten: "Móc khóa tên",
    ma: "P6-03",
    gia: 55000,
    bac: [{ tu: 3, gia: 50000 }],
    kieu: [
      { id: "noi" as const, cong: 0 },
      { id: "chim" as const, cong: 5000 },
    ],
  };
  const don = (mau: string[], ngay = ""): DonNhom => ({
    mon,
    kieu: "chim",
    nguoi: ["An", "An", "Nguyễn Phượng"].map((t, i) => ({ ten: t, mau: mau[i % mau.length]! })),
    ngay,
  });
  it("lời nhắn một màu: đủ từng tên, kiểu, ngày và tổng theo giá lẻ", () => {
    const tin = soanTinNhom({ ...don(["cam"], "2027-01-20"), mon: { ...mon, bac: [] } }, mau, "vi");
    expect(tin).toContain("3 cái:\n1. An\n2. An\n3. Nguyễn Phượng\n");
    expect(tin).toContain("Màu chung: Cam\nKiểu: Khắc chìm\nCần trước ngày: ");
    expect(tin).toContain("giá lẻ là 180.000đ");
    expect(tin).toContain(`Mã đối chiếu: ${maNhom(don(["cam"]))}`);
  });
  it("đủ số cái của một mốc thì lời nhắn ghi tổng theo giá mốc đó", () => {
    expect(soanTinNhom(don(["cam"]), mau, "vi")).toContain("giá từ 3 cái là 165.000đ");
    expect(soanTinNhom(don(["cam"]), mau, "en")).toContain("price for 3 or more that is 165,000 VND");
  });
  it("lời nhắn nhiều màu ghi rõ ai màu nào và mỗi màu mấy cái", () => {
    const tin = soanTinNhom(don(["cam", "do", "cam"]), mau, "vi");
    expect(tin).toContain("1. An, cam\n2. An, đỏ\n3. Nguyễn Phượng, cam\n\nSố cái theo màu: Cam 2, Đỏ 1");
    expect(tin).not.toContain("Cần trước");
  });
  it("đổi một màu là mã đối chiếu đổi", () => {
    expect(maNhom(don(["cam"]))).not.toBe(maNhom(don(["cam", "do", "cam"])));
  });
  it("hai bạn trùng tên vẫn nhớ màu riêng, thêm người ở trên không làm lệch", () => {
    expect(khoaTen(["An", "Bình", "An"])).toEqual(["An#1", "Bình#1", "An#2"]);
    expect(khoaTen(["Chi", "An", "Bình", "An"]).slice(1)).toEqual(["An#1", "Bình#1", "An#2"]);
  });
});

describe("màu khách chọn", () => {
  it("nút trùng màu nền thì có viền: trắng ở giao diện sáng, đen ở giao diện tối", () => {
    const loc = (nen: string) => mau.filter((m) => canVien(m.hex, nen)).map((m) => m.id);
    expect(loc(brand.themes.sang.tokens.nen)).toEqual(["trang"]);
    expect(loc(brand.themes.toi.tokens.nen)).toEqual(["den"]);
  });
  it("món không có màu khách muốn thì mời màu gần nhất", () => {
    const con = [theo("do"), theo("trang"), theo("den")];
    expect(mauGanNhat(theo("do"), con).id).toBe("do");
    expect(mauGanNhat(theo("cam"), con).id).toBe("do");
    expect(mauGanNhat({ id: "xam", hex: "#4a4a4a" }, con).id).toBe("den");
    expect(mauGanNhat({ id: "kem", hex: "#f4efe0" }, con).id).toBe("trang");
  });
});

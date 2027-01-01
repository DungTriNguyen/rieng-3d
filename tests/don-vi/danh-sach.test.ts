import { describe, expect, it } from "vitest";
import {
  boMuc,
  daLuu,
  docDanhSach,
  ghepMon,
  LUU_TOI_DA,
  soanTinDanhSach,
  themMuc,
  tienTungDong,
  tongTien,
  type MucLuu,
} from "@/domain/danh-sach";
import { maDoiChieu } from "@/domain/ma-doi-chieu";

const muc = (slug: string, chu = "An", soLuong = 1): MucLuu => ({
  slug,
  chon: { chu, kieu: "chim", mau: "den", soLuong },
});
const mon = (slug: string, ma: string, gia: number, giaTu = false) => ({
  slug,
  ma,
  ten: `Món ${ma}`,
  gia,
  bac: [],
  giaTu,
  kieu: [{ id: "chim" as const, cong: 0 }],
  mau: [{ id: "den", ten: "Đen" }],
});

describe("danh sách món đã lưu", () => {
  it("lưu lại cùng bản thì đổi số lượng, khác chữ thì thêm dòng", () => {
    const mot = themMuc([], muc("hop"));
    expect(themMuc(mot, muc("hop", " An ", 3))).toEqual([muc("hop", " An ", 3)]);
    expect(themMuc(mot, muc("hop", "Ân"))).toHaveLength(2);
  });
  it("đủ chỗ thì giữ nguyên, không tự xóa món cũ", () => {
    const day = Array.from({ length: LUU_TOI_DA }, (_, i) => muc("hop", `Ten ${i}`));
    expect(themMuc(day, muc("hop", "Moi"))).toEqual(day);
    expect(themMuc(day, muc("hop", "Ten 3", 5))[3]).toEqual(muc("hop", "Ten 3", 5));
  });
  it("bỏ đúng một bản, không đụng bản khác chữ", () => {
    expect(boMuc([muc("hop"), muc("hop", "Ân")], muc("hop", "An", 9))).toEqual([muc("hop", "Ân")]);
  });
  it("biết bản đang xem đã lưu chưa, tính cả số lượng", () => {
    expect(daLuu([muc("hop")], muc("hop"))).toBe(true);
    expect(daLuu([muc("hop")], muc("hop", "An", 2))).toBe(false);
  });
  it("dữ liệu hỏng trong máy khách thì lược ra, không ném lỗi", () => {
    for (const x of [null, "", "{", "{}", "[null, 3, {}]", '[{"slug":1}]']) expect(docDanhSach(x)).toEqual([]);
    const la = JSON.stringify([{ slug: "hop", chon: { chu: 5, kieu: "chim", mau: "den", soLuong: -4 } }, muc("hop")]);
    expect(docDanhSach(la)).toEqual([muc("hop", ""), muc("hop")]);
  });
  it("món, kiểu hoặc màu không còn bán thì bỏ dòng đó", () => {
    const ds = [muc("hop"), muc("da-bo"), { ...muc("hop"), chon: { ...muc("hop").chon, mau: "xanh" } }];
    expect(ghepMon(ds, [mon("hop", "P6-07", 240000)])).toHaveLength(1);
  });
  it("lời nhắn gộp có từng món, chữ, mã, link và tổng tiền", () => {
    const ds = ghepMon(
      [muc("hop", "Nhà An", 2), muc("khoa", "")],
      [mon("hop", "P6-07", 240000), mon("khoa", "P6-08", 55000, true)],
    );
    expect(tongTien(ds)).toBe(535000);
    const tin = soanTinDanhSach(ds, "https://vi-du.vn", "vi");
    expect(tin).toContain("đặt 2 món");
    expect(tin).toContain("Chữ: Nhà An. Khắc chìm, đen, số lượng 2");
    expect(tin).toContain("Chữ: mình gửi sau");
    expect(tin).toContain(`Mã ${maDoiChieu("P6-07", ds[0]!.chon)}: https://vi-du.vn/xem/hop?ten=Nh%C3%A0+An`);
    expect(tin).toContain("Tạm tính: từ 535.000đ");
  });

  it("nhiều dòng cùng món thì cộng dồn số cái rồi mới lấy giá theo mốc", () => {
    const khoa = { ...mon("khoa", "P6-08", 55000), bac: [{ tu: 10, gia: 50000 }] };
    const hop = { ...mon("hop", "P6-07", 240000), bac: [{ tu: 10, gia: 200000 }] };
    const ds = ghepMon([muc("khoa", "An", 6), muc("khoa", "Bình", 4), muc("hop", "An", 9)], [khoa, hop]);
    expect(tienTungDong(ds)).toEqual([300000, 200000, 2160000]);
    expect(tongTien(ds)).toBe(2660000);
    expect(tienTungDong(ds.slice(0, 1))).toEqual([330000]);
  });
});

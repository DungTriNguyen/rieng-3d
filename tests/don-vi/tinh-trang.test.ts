import { describe, expect, it } from "vitest";
import type { TrangThai } from "../../quan-tri/chung/api";
import { tinhTrang } from "../../quan-tri/chung/tinh-trang";

const LUC = "2027-01-02T01:00:00.000Z";
const sau = (phut: number) => Date.parse(LUC) + phut * 60_000;
const t = (doi: Partial<TrangThai>): TrangThai => ({ daSua: [], dang: { ban: 3, luc: LUC }, web: null, ...doi });
const web = (ban: number) => ({ ban, luc: null, diaChi: null });

describe("tình trạng hiện ở trang đầu", () => {
  it("còn mục chưa đưa lên thì luôn báo trước", () => {
    expect(tinhTrang(t({ daSua: ["cua-hang"], web: web(3) }), null, sau(1))).toEqual({ kieu: "da-sua", soMuc: 1 });
  });
  it("chưa sửa, chưa đưa gì lên", () => {
    expect(tinhTrang(t({ dang: null, web: web(0) }), null, sau(1))).toEqual({ kieu: "chua-sua" });
  });
  it("web khách đã chạy đúng bản thì báo khớp", () => {
    expect(tinhTrang(t({ web: web(3) }), "da-goi", sau(1))).toMatchObject({ kieu: "khop", ban: 3 });
  });
  it("mới đưa lên thì đang dựng, quá 10 phút thì báo chưa tới", () => {
    expect(tinhTrang(t({ web: web(2) }), null, sau(2)).kieu).toBe("dang-dung");
    expect(tinhTrang(t({ web: web(2) }), null, sau(11))).toMatchObject({ kieu: "chua-toi", vi: "lau" });
    expect(tinhTrang(t({}), null, sau(11)).kieu).toBe("khong-biet");
  });
  it("lệnh build không đi được thì nói ngay lý do, bấm lại thành công thì chờ tiếp", () => {
    expect(tinhTrang(t({ web: web(2) }), "chua-dat", sau(0))).toMatchObject({ kieu: "chua-toi", vi: "chua-dat" });
    expect(tinhTrang(t({ web: web(2) }), "loi", sau(0))).toMatchObject({ kieu: "chua-toi", vi: "loi" });
    expect(tinhTrang(t({ web: web(2) }), "da-goi", sau(30)).kieu).toBe("dang-dung");
  });
});

import { describe, expect, it } from "vitest";
import { docSoGo, docTien, soThapPhan } from "@/domain/so";

describe("đọc số chủ shop gõ", () => {
  it("dấu phẩy hay dấu chấm đều được, trống là null", () => {
    expect(["7", " 50 ", "0,5", "0.5", "", "  "].map(docSoGo)).toEqual([7, 50, 0.5, 0.5, null, null]);
  });
  it("không hiểu thì giữ nguyên chữ, để bộ kiểm báo đúng ô chứ không lặng lẽ thành ô trống", () => {
    expect(["bảy", "7 ngày", "-3", "1,2,3"].map(docSoGo)).toEqual(["bảy", "7 ngày", "-3", "1,2,3"]);
  });
  it("giá tiền nhận nhiều cách viết", () => {
    expect(["45.000", "45000", "45 000 đ", "45k", "45,5K", "1.200.000đ", "45,000"].map(docTien)).toEqual([
      45000, 45000, 45000, 45000, 45500, 1200000, 45000,
    ]);
    expect(docTien(" ")).toBeNull();
    expect(["bốn lăm", "45.00", "4.5000", "-5k"].map(docTien)).toEqual(["bốn lăm", "45.00", "4.5000", "-5k"]);
  });
  it("viết số lẻ theo ngôn ngữ", () => {
    expect([soThapPhan(0.5, "vi"), soThapPhan(0.5, "en"), soThapPhan(25, "vi")]).toEqual(["0,5", "0.5", "25"]);
  });
});

import { expect, it } from "vitest";
import { dieuKhoanSchema } from "@/domain/dieu-khoan";
import goc from "@/content/dieu-khoan.json";

const loi = (sua: object) =>
  dieuKhoanSchema.safeParse({ ...goc, ...sua }).error?.issues.map((i) => [i.path.join("."), i.message]) ?? [];

it("điều khoản trong khoảng hợp lý thì nhận", () => {
  expect(loi({})).toEqual([]);
  expect(loi({ baoLoiNgay: 14, datCocPhanTram: 100, giaoHangNgay: [2, 2], saiSoMm: 0.25, canhDaiNhatMm: 256 })).toEqual(
    [],
  );
});

it("sai ô nào thì báo ô đó, bằng tiếng Việt", () => {
  expect(loi({ datCocPhanTram: 0 })).toEqual([["datCocPhanTram", "Ghi số nguyên từ 1 đến 100"]]);
  expect(loi({ baoLoiNgay: "bảy" })).toEqual([["baoLoiNgay", "Ghi số nguyên từ 1 đến 90"]]);
  expect(loi({ suaHinhLan: null })).toEqual([["suaHinhLan", "Ghi số nguyên từ 1 đến 20"]]);
  expect(loi({ giaoHangNgay: [5, 2] })).toEqual([["giaoHangNgay.1", "Không được ít hơn số ngày nhanh nhất"]]);
  expect(loi({ saiSoMm: 0 })).toEqual([["saiSoMm", "Ghi số từ 0,05 đến 5"]]);
  expect(loi({ canhDaiNhatMm: 9 })).toEqual([["canhDaiNhatMm", "Ghi số từ 5 đến 100"]]);
});

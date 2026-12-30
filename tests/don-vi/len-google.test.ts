import { describe, expect, it } from "vitest";
import { monCungDip } from "@/domain/mon";
import { getKho } from "@/data";
import { dipLenGoogle, monLenGoogle, trangCamKetLenGoogle, trangChungLenGoogle } from "@/domain/len-google";

const mon = (demo: boolean, trangThai: "nhan-dat" | "sap-co" = "nhan-dat", dip = ["tet"]) => ({
  slug: "a",
  demo,
  trangThai,
  dip,
});

describe("trang nào được lên Google", () => {
  it("món mẫu không bao giờ lên", () => {
    expect(monLenGoogle(mon(true))).toBe(false);
    expect(monLenGoogle(mon(false))).toBe(true);
  });
  it("dịp cần ba món thật đang nhận đặt", () => {
    const that = mon(false);
    expect(dipLenGoogle("tet", [that, that, that])).toBe(true);
    expect(dipLenGoogle("tet", [that, that, mon(true)])).toBe(false);
    expect(dipLenGoogle("tet", [that, that, mon(false, "sap-co")])).toBe(false);
    expect(dipLenGoogle("8-3", [that, that, that])).toBe(false);
  });
  it("trang chủ chờ có ít nhất một món thật", () => {
    expect(trangChungLenGoogle([mon(true)])).toBe(false);
    expect(trangChungLenGoogle([mon(true), mon(false)])).toBe(true);
  });
  it("trang có cam kết chờ chủ shop chốt điều khoản", () => {
    expect(trangCamKetLenGoogle([mon(false)], { demo: true })).toBe(false);
    expect(trangCamKetLenGoogle([mon(true)], { demo: false })).toBe(false);
    expect(trangCamKetLenGoogle([mon(false)], { demo: false })).toBe(true);
  });
});

describe("thứ tự món ở trang dịp", () => {
  it("trang bàn làm việc mở đầu bằng tên đứng", async () => {
    expect((await getKho("vi").monCuaDip("ban-lam-viec"))[0]?.slug).toBe("ten-dung");
  });
  it("món sắp có luôn đứng sau món nhận đặt", async () => {
    for (const d of await getKho("vi").dsDip()) {
      const tt = (await getKho("vi").monCuaDip(d.slug)).map((m) => m.trangThai);
      expect(tt).toEqual([...tt].sort());
    }
  });
});

describe("món gợi ý thêm", () => {
  const m = (slug: string, dip: string[], trangThai: "nhan-dat" | "sap-co" = "nhan-dat") => ({ slug, dip, trangThai });
  const ds = [m("a", ["tet"]), m("b", ["tet", "8-3"]), m("c", ["tet"]), m("d", ["8-3"]), m("e", ["tet"], "sap-co")];
  it("món chung nhiều dịp đứng trước, rồi tới món kế tiếp trong tệp", () => {
    expect(monCungDip(ds[1]!, ds, 4).map((x) => x.slug)).toEqual(["c", "d", "a"]);
    expect(monCungDip(ds[2]!, ds, 4).map((x) => x.slug)).toEqual(["a", "b"]);
  });
  it("không gợi ý chính nó, không quá số cần", () => {
    expect(monCungDip(ds[0]!, ds, 1).map((x) => x.slug)).toEqual(["b"]);
  });
});

import { describe, expect, it } from "vitest";
import { bacDat, donGia } from "@/domain/gia";
import { bacGia, giaNhomSchema, kiemGiaNhom, loiGiaNhom } from "@/domain/gia-nhom";
import { getKho } from "@/data";

const mon = [
  { slug: "moc", gia: 55000, datNhom: true },
  { slug: "chu", gia: 190000, datNhom: false },
];
const kiem = (gia: Record<string, (number | null)[]>) => kiemGiaNhom({ moc: [10, 30], gia }, mon);

describe("giá theo số lượng", () => {
  it("để trống một hay mọi ô đều được", () => {
    expect(() => kiem({ moc: [null, null] })).not.toThrow();
    expect(() => kiem({ moc: [null, 50000] })).not.toThrow();
    expect(() => kiem({ moc: [50000, 45000] })).not.toThrow();
  });

  it("đặt nhiều hơn mà đắt hơn thì dừng, kể cả khi ô ở giữa còn trống", () => {
    expect(() => kiem({ moc: [60000, null] })).toThrow("cao hơn");
    expect(() => kiem({ moc: [null, 60000] })).toThrow("cao hơn");
    expect(() => kiem({ moc: [45000, 50000] })).toThrow("cao hơn");
  });

  it("chỉ đúng ô sai, kèm giá của mốc nhỏ hơn để biết sửa về đâu", () => {
    expect(loiGiaNhom({ moc: [10, 30], gia: { moc: [60000, null] } }, mon)).toEqual([
      { o: "gia.moc.0", chu: "Đặt nhiều hơn mà giá lại cao hơn. Giá lẻ đang là 55.000đ." },
    ]);
    expect(loiGiaNhom({ moc: [10, 30], gia: { moc: [45000, 50000] } }, mon)).toEqual([
      { o: "gia.moc.1", chu: "Đặt nhiều hơn mà giá lại cao hơn. Giá từ 10 cái đang là 45.000đ." },
    ]);
  });

  it("món chưa có dòng giá thì coi như để trống, dòng của món không đặt nhóm thì bỏ qua", () => {
    expect(() => kiem({})).not.toThrow();
    expect(() => kiem({ moc: [null, null], chu: [999000, null] })).not.toThrow();
    expect(bacGia({ moc: [10, 30], gia: {} }, "moc")).toEqual([]);
  });

  it("giá trong repo ghi đúng món đặt nhóm, không thiếu không thừa", async () => {
    const nhom = (await getKho("vi").dsMon()).filter((m) => m.datNhom).map((m) => m.slug);
    expect(Object.keys((await getKho("vi").giaNhom()).gia).sort()).toEqual(nhom.sort());
  });

  it("giá quá nhỏ hoặc không phải số thì báo bằng tiếng Việt", () => {
    const loi = (g: unknown) => giaNhomSchema.safeParse({ moc: [10], gia: { moc: [g] } }).error?.issues[0]?.message;
    expect([loi(45), loi("abc"), loi(1500.5)]).toEqual(Array(3).fill("Ghi đủ số đồng, ví dụ 45.000"));
    expect([loi(45000), loi(null)]).toEqual([undefined, undefined]);
  });

  it("mốc phải tăng dần, mỗi mốc một ô", () => {
    expect(giaNhomSchema.safeParse({ moc: [30, 10], gia: {} }).success).toBe(false);
    expect(giaNhomSchema.safeParse({ moc: [10, 30], gia: { moc: [null] } }).success).toBe(false);
  });

  it("web đang dùng bốn mốc 10, 30, 50, 100", async () => {
    expect((await getKho("vi").giaNhom()).moc).toEqual([10, 30, 50, 100]);
  });

  it("đủ số cái của mốc nào thì tính giá mốc đó, chưa đủ thì giá lẻ", () => {
    const moc = {
      gia: 55000,
      kieu: [{ id: "noi" as const, cong: 5000 }],
      bac: bacGia({ moc: [10, 30, 50], gia: { moc: [50000, null, 45000] } }, "moc"),
    };
    expect([1, 9, 10, 49, 50, 200].map((so) => donGia(moc, "noi", so))).toEqual([
      60000, 60000, 55000, 55000, 50000, 50000,
    ]);
    // Mốc 30 chưa có giá: vẫn giữ giá của mốc 10, và nói đúng là giá mốc 10.
    expect(bacDat(moc, 35)?.tu).toBe(10);
  });

  it("chưa điền giá nhóm thì mọi số lượng đều theo giá lẻ", async () => {
    for (const m of await getKho("vi").dsMon()) expect(donGia(m, m.kieu[0]!.id, 100)).toBe(donGia(m, m.kieu[0]!.id));
  });
});

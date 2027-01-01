import { describe, expect, it } from "vitest";
import { giaNhomSchema, kiemGiaNhom } from "@/domain/gia-nhom";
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

  it("thiếu món hoặc ghi nhầm món thì dừng", () => {
    expect(() => kiem({})).toThrow("thiếu dòng của món moc");
    expect(() => kiem({ moc: [null, null], chu: [null, null] })).toThrow("chu không phải món đặt nhóm");
  });

  it("mốc phải tăng dần, mỗi mốc một ô", () => {
    expect(giaNhomSchema.safeParse({ moc: [30, 10], gia: {} }).success).toBe(false);
    expect(giaNhomSchema.safeParse({ moc: [10, 30], gia: { moc: [null] } }).success).toBe(false);
  });

  it("web đang dùng bốn mốc 10, 30, 50, 100", async () => {
    expect((await getKho("vi").giaNhom()).moc).toEqual([10, 30, 50, 100]);
  });
});

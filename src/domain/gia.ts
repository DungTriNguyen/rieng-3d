import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";

export type LuaChon = { chu: string; kieu: KieuKhac; mau: string; soLuong: number };

export const SO_LUONG_TOI_DA = 99;

export function dinhDangTien(dong: number, nn: NgonNgu): string {
  const nhom = (dau: string) => dong.toString().replace(/\B(?=(\d{3})+(?!\d))/g, dau);
  return nn === "en" ? `${nhom(",")} VND` : `${nhom(".")}đ`;
}

/** Món có giá đổi theo cỡ thì ghi "từ" trước con số. */
export function ghiGia(dong: number, giaTu: boolean, nn: NgonNgu): string {
  return `${giaTu ? (nn === "en" ? "from " : "từ ") : ""}${dinhDangTien(dong, nn)}`;
}

export function kepSoLuong(n: number): number {
  return Number.isFinite(n) ? Math.min(SO_LUONG_TOI_DA, Math.max(1, Math.trunc(n))) : 1;
}

/** Giá một cái khi đặt từ bao nhiêu cái, xếp từ ít tới nhiều, chỉ gồm mốc đã có giá. */
export type BacGia = readonly { tu: number; gia: number }[];

/** Phần của món cần để tính tiền. Món không có giá theo số lượng thì bac là danh sách trống. */
export type MonTinhTien = { gia: number; bac: BacGia; kieu: readonly { id: KieuKhac; cong: number }[] };

/** Mốc cao nhất đã đủ số cái. Mốc trên chưa có giá thì vẫn giữ giá của mốc dưới. */
export const bacDat = (mon: Pick<MonTinhTien, "bac">, so: number): BacGia[number] | undefined =>
  mon.bac.findLast((b) => so >= b.tu);

/** Giá một cái, tính theo số cái của cả đơn. */
export function donGia(mon: MonTinhTien, kieu: KieuKhac, so = 1): number {
  return (bacDat(mon, so)?.gia ?? mon.gia) + (mon.kieu.find((k) => k.id === kieu)?.cong ?? 0);
}

export function tamTinh(mon: MonTinhTien, chon: LuaChon): number {
  const so = kepSoLuong(chon.soLuong);
  return donGia(mon, chon.kieu, so) * so;
}

export const hienGia = (mon: { gia: number; giaTu: boolean }, nn: NgonNgu): string => ghiGia(mon.gia, mon.giaTu, nn);

export function hienSoNgay([it, nhieu]: readonly [number, number], nn: NgonNgu): string {
  if (nn === "en") return it === nhieu ? `${it} day${it > 1 ? "s" : ""}` : `${it} to ${nhieu} days`;
  return it === nhieu ? `${it} ngày` : `${it} đến ${nhieu} ngày`;
}
